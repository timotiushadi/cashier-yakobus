<?php

namespace App\Http\Controllers;

use App\Exports\SupplierMenuTemplateExport;
use App\Imports\SupplierMenuImport;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Supplier;
use App\Services\BarcodeGenerator;
use App\Http\Requests\SupplierMenuImportRequest;
use App\Http\Requests\SupplierMenuImportCommitRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class SupplierMenuImportController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/MasterData/Supplier/ImportMenu', [
            'currentYear' => now()->year,
            'defaultTargetYear' => now()->year,
        ]);
    }

    public function downloadTemplate(Request $request)
    {
        $year = (int) $request->query('year', now()->year);

        return Excel::download(
            new SupplierMenuTemplateExport($year),
            "Template Import Menu {$year}.xlsx"
        );
    }

    public function preview(SupplierMenuImportRequest $request)
    {
        try {
            $year = (int) $request->input('year', now()->year);
            $sheets = Excel::toCollection(new SupplierMenuImport, $request->file('file'));
            $rows = $sheets->first() ?? collect();

            // Matching is scoped to the selected year's suppliers - "no" is only
            // guaranteed unique within a year.
            $suppliers = Supplier::where('year', $year)->get(['id', 'no', 'name']);
            $categories = ProductCategory::all(['id', 'name']);

            $suppliersByNo = $suppliers->keyBy('no');
            $normalizedSuppliers = $suppliers->mapWithKeys(fn ($s) => [Str::lower(trim($s->name)) => $s]);
            $normalizedCategories = $categories->mapWithKeys(fn ($c) => [Str::lower(trim($c->name)) => $c]);

            $vendorGroups = [];
            $unmatchedVendors = [];
            $invalidRows = [];
            $warnings = [];
            $seenNamesBySupplier = [];
            $seenRowKeys = [];

            foreach ($rows as $index => $row) {
                $rowNumber = $index + 2; // +1 for 0-index, +1 for the heading row
                $noVendorRaw = trim((string) ($row['no_vendor'] ?? ''));
                $vendorName = trim((string) ($row['nama_vendor'] ?? ''));
                $menuName = trim((string) ($row['menu'] ?? ''));
                $jenis = trim((string) ($row['jenis'] ?? ''));
                $hargaRaw = $row['harga'] ?? null;

                if ($noVendorRaw === '' && $vendorName === '' && $menuName === '') {
                    continue; // fully blank row, not an error
                }

                if (($noVendorRaw === '' && $vendorName === '') || $menuName === '') {
                    $invalidRows[] = [
                        'row' => $rowNumber,
                        'reason' => $menuName === ''
                            ? 'Nama menu kosong.'
                            : 'Nomor vendor dan nama vendor kosong.',
                    ];
                    continue;
                }

                // Primary match: vendor number (unique within the current year,
                // pre-filled by the template - not typed by hand, so no typos).
                // Name is kept as a fallback for hand-entered rows, and as a
                // cross-check against the number in case a row got edited
                // inconsistently (e.g. number copied from one row, name from another).
                $supplierByNo = ($noVendorRaw !== '' && is_numeric($noVendorRaw))
                    ? $suppliersByNo->get((int) $noVendorRaw)
                    : null;
                $supplierByName = $vendorName !== ''
                    ? $normalizedSuppliers->get(Str::lower($vendorName))
                    : null;

                if ($supplierByNo && $supplierByName && $supplierByNo->id !== $supplierByName->id) {
                    $invalidRows[] = [
                        'row' => $rowNumber,
                        'reason' => "Nomor vendor ({$noVendorRaw}) dan nama vendor (\"{$vendorName}\") tidak cocok - nomor mengarah ke \"{$supplierByNo->name}\", nama mengarah ke \"{$supplierByName->name}\". Baris ini diabaikan.",
                    ];
                    continue;
                }

                $supplier = $supplierByNo ?? $supplierByName;

                if (!$supplier) {
                    $unmatchedVendors[] = [
                        'row' => $rowNumber,
                        'no_vendor' => $noVendorRaw,
                        'nama_vendor' => $vendorName,
                        'menu' => $menuName,
                    ];
                    continue;
                }

                $dedupeKey = $supplier->id . '|' . Str::lower($menuName);
                if (isset($seenRowKeys[$dedupeKey])) {
                    $invalidRows[] = [
                        'row' => $rowNumber,
                        'reason' => "Duplikat: \"{$menuName}\" untuk vendor \"{$supplier->name}\" sudah muncul di baris {$seenRowKeys[$dedupeKey]}. Baris ini diabaikan.",
                    ];
                    continue;
                }
                $seenRowKeys[$dedupeKey] = $rowNumber;

                // Price validation: strip formatting (thousand separators, "Rp") down to digits only.
                $priceDigits = preg_replace('/[^0-9]/', '', (string) $hargaRaw);
                $price = $priceDigits === '' ? 0 : (float) $priceDigits;
                $priceError = $price <= 0
                    ? "Harga tidak valid (\"" . trim((string) $hargaRaw) . "\") - baris ini otomatis dilewati, isi harga yang benar sebelum disimpan."
                    : null;

                $category = $normalizedCategories->get(Str::lower($jenis));
                $categoryError = $category
                    ? null
                    : "Kategori \"{$jenis}\" tidak dikenali - pilih kategori manual sebelum disimpan.";
                if ($categoryError) {
                    $warnings[] = "Baris {$rowNumber}: {$categoryError} (item \"{$menuName}\", vendor {$supplier->name}).";
                }

                if (!isset($vendorGroups[$supplier->id])) {
                    $vendorGroups[$supplier->id] = [
                        'supplier_id' => $supplier->id,
                        'supplier_name' => $supplier->name,
                        'matched' => [],
                        'new_items' => [],
                    ];
                }

                $seenNamesBySupplier[$supplier->id][Str::lower($menuName)] = true;

                $existingProduct = Product::where('supplier_id', $supplier->id)
                    ->whereRaw('LOWER(TRIM(name)) = ?', [Str::lower($menuName)])
                    ->first();

                if ($existingProduct) {
                    $vendorGroups[$supplier->id]['matched'][] = [
                        'product_id' => $existingProduct->id,
                        'name' => $existingProduct->name,
                        'old_price' => $existingProduct->selling_price,
                        'new_price' => $price,
                        'error' => $priceError,
                    ];
                } else {
                    $vendorGroups[$supplier->id]['new_items'][] = [
                        'name' => $menuName,
                        'category_id' => $category->id ?? null,
                        'category_name' => $category->name ?? $jenis,
                        'price' => $price,
                        'barcode_quota' => 1,
                        'stock_quantity' => 0,
                        'error' => $priceError ?? $categoryError,
                    ];
                }
            }

            foreach ($vendorGroups as $supplierId => &$group) {
                $missing = Product::where('supplier_id', $supplierId)
                    ->where('is_selling', true)
                    ->get(['id', 'name'])
                    ->filter(fn ($p) => !isset($seenNamesBySupplier[$supplierId][Str::lower(trim($p->name))]))
                    ->values();

                $group['missing_from_import'] = $missing
                    ->map(fn ($p) => ['product_id' => $p->id, 'name' => $p->name])
                    ->all();
            }
            unset($group);

            return response()->json([
                'status' => 'success',
                'vendors' => array_values($vendorGroups),
                'unmatched_vendors' => $unmatchedVendors,
                'invalid_rows' => $invalidRows,
                'warnings' => $warnings,
                'categories' => $categories->values(),
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Error previewing supplier menu import: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal membaca file. Pastikan format kolom sesuai (nama vendor, menu, jenis, harga).',
            ], 500);
        }
    }

    public function commit(SupplierMenuImportCommitRequest $request)
    {
        $validated = $request->validated();

        try {
            DB::transaction(function () use ($validated) {
                $barcodeGenerator = new BarcodeGenerator();
                $supplierCache = [];

                foreach ($validated['items'] as $item) {
                    if ($item['action'] === 'skip') {
                        continue;
                    }

                    if ($item['action'] === 'update') {
                        Product::where('id', $item['product_id'])->update([
                            'next_selling_price' => $item['price'],
                        ]);
                        continue;
                    }

                    // action === 'create'
                    $supplierId = $item['supplier_id'];
                    if (!isset($supplierCache[$supplierId])) {
                        $supplierCache[$supplierId] = Supplier::find($supplierId);
                    }
                    $supplier = $supplierCache[$supplierId];

                    $price = $item['price'];
                    $charityRate = (float) ($supplier->charity_rate ?? 0);
                    $returnPrice = floor($price * (1 - $charityRate / 100));

                    Product::create([
                        'supplier_id' => $supplierId,
                        'category_id' => $item['category_id'],
                        'name' => $item['name'],
                        'selling_price' => $price,
                        'barcode_quota' => $item['barcode_quota'] ?? 1,
                        'stock_quantity' => $item['stock_quantity'] ?? 0,
                        'initial_quantity' => $item['stock_quantity'] ?? 0,
                        'return_price' => $returnPrice,
                        'barcode' => $barcodeGenerator->generate($supplier->no, $supplier->year),
                        'is_selling' => false,
                        'pending_activation' => true,
                    ]);
                }
            });

            Log::info('Supplier menu import committed', [
                'user_id' => auth()->id(),
                'item_count' => count($validated['items']),
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Import berhasil disimpan.',
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Error committing supplier menu import: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menyimpan hasil import.',
            ], 500);
        }
    }
}
