<?php

namespace App\Http\Controllers;

use App\Exports\SupplierBulkTemplateExport;
use App\Imports\SupplierMenuImport;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Supplier;
use App\Services\BarcodeGenerator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class SupplierBulkController extends Controller
{
    public function index()
    {
        $currentYear = now()->year;

        $availableSourceYears = Supplier::query()
            ->select('year')
            ->distinct()
            ->orderBy('year', 'desc')
            ->pluck('year')
            ->map(fn ($y) => (int) $y)
            ->values()
            ->all();

        if (! in_array($currentYear, $availableSourceYears, true)) {
            $availableSourceYears[] = $currentYear;
            rsort($availableSourceYears);
        }

        $defaultSourceYear = $currentYear;
        $defaultTargetYear = $defaultSourceYear + 1;

        $minYear = min($availableSourceYears);
        $maxYear = max($currentYear, max($availableSourceYears)) + 5;
        $availableTargetYears = range($minYear, $maxYear);

        $sourceSuppliers = $this->getSourceSuppliersForYear($defaultSourceYear);

        $categories = ProductCategory::orderBy('name')->get(['id', 'name']);

        $usedTargetNumbers = Supplier::where('year', $defaultTargetYear)
            ->pluck('no')
            ->map(fn ($n) => (int) $n)
            ->values();

        return Inertia::render('Backsite/MasterData/Supplier/BulkInput', [
            'currentYear' => $defaultSourceYear,
            'defaultTargetYear' => $defaultTargetYear,
            'availableSourceYears' => $availableSourceYears,
            'availableTargetYears' => $availableTargetYears,
            'maxVendorNo' => Supplier::maxNoForYear($defaultTargetYear),
            'sourceSuppliers' => $sourceSuppliers,
            'categories' => $categories,
            'usedTargetNumbers' => $usedTargetNumbers,
        ]);
    }

    public function sourceSuppliers(Request $request)
    {
        $sourceYear = (int) $request->query('source_year', now()->year);

        return response()->json([
            'source_year' => $sourceYear,
            'suppliers' => $this->getSourceSuppliersForYear($sourceYear),
        ]);
    }

    private function getSourceSuppliersForYear(int $year)
    {
        return Supplier::where('year', $year)
            ->with(['product' => function ($q) {
                $q->select([
                    'id',
                    'supplier_id',
                    'category_id',
                    'name',
                    'selling_price',
                    'return_price',
                    'barcode_quota',
                    'is_selling',
                ])->orderBy('id');
            }])
            ->withCount('product')
            ->orderBy('no')
            ->get([
                'id',
                'no',
                'year',
                'name',
                'contact',
                'address',
                'charity_rate',
                'bca_account_number',
                'bca_account_name',
                'is_active',
            ]);
    }

    public function downloadTemplate(Request $request)
    {
        $sourceYear = (int) $request->query('source_year', now()->year);

        return Excel::download(
            new SupplierBulkTemplateExport($sourceYear),
            "Template Bulk Vendor {$sourceYear}.xlsx"
        );
    }

    public function preview(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:5120',
            'year' => 'required|integer|min:2020|max:2099',
        ]);

        try {
            $targetYear = (int) $request->input('year');
            $maxNo = Supplier::maxNoForYear($targetYear);
            $sheets = Excel::toCollection(new SupplierMenuImport, $request->file('file'));
            $rows = $sheets->first() ?? collect();

            $existingNumbers = Supplier::where('year', $targetYear)
                ->pluck('no')
                ->map(fn ($n) => (int) $n)
                ->flip();

            $validRows = [];
            $invalidRows = [];
            $seenNumbers = [];

            foreach ($rows as $index => $row) {
                $rowNumber = $index + 2;
                $noRaw = trim((string) ($row['no'] ?? $row['no_vendor'] ?? ''));
                $name = trim((string) ($row['nama'] ?? $row['nama_vendor'] ?? $row['name'] ?? ''));
                $contact = trim((string) ($row['kontak'] ?? $row['contact'] ?? ''));
                $address = trim((string) ($row['alamat'] ?? $row['address'] ?? ''));
                $charityRaw = $row['charity_rate'] ?? $row['komisi'] ?? 10;
                $bcaNo = trim((string) ($row['no_rekening_bca'] ?? $row['bca_account_number'] ?? ''));
                $bcaName = trim((string) ($row['nama_rekening_bca'] ?? $row['bca_account_name'] ?? ''));

                if ($noRaw === '' && $name === '' && $contact === '' && $address === '') {
                    continue;
                }

                if ($noRaw === '' || ! ctype_digit($noRaw)) {
                    $invalidRows[] = ['row' => $rowNumber, 'reason' => "Nomor vendor harus berupa angka (1-{$maxNo})."];
                    continue;
                }

                $no = (int) $noRaw;
                if ($no < 1 || $no > $maxNo) {
                    $invalidRows[] = ['row' => $rowNumber, 'reason' => "Nomor vendor {$no} di luar rentang 1-{$maxNo}."];
                    continue;
                }

                if ($name === '') {
                    $invalidRows[] = ['row' => $rowNumber, 'reason' => "Nama vendor untuk nomor {$no} wajib diisi."];
                    continue;
                }

                if (isset($seenNumbers[$no])) {
                    $invalidRows[] = ['row' => $rowNumber, 'reason' => "Nomor vendor {$no} duplikat di dalam file."];
                    continue;
                }

                if ($existingNumbers->has($no)) {
                    $invalidRows[] = ['row' => $rowNumber, 'reason' => "Nomor vendor {$no} sudah terdaftar pada tahun {$targetYear}."];
                    continue;
                }

                $charityRate = is_numeric($charityRaw) ? (float) $charityRaw : 10.0;
                if ($charityRate < 0 || $charityRate > 100) {
                    $invalidRows[] = ['row' => $rowNumber, 'reason' => "Charity rate harus antara 0-100."];
                    continue;
                }

                $seenNumbers[$no] = true;
                $validRows[] = [
                    'no' => $no,
                    'name' => $name,
                    'contact' => $contact !== '' ? $contact : '-',
                    'address' => $address !== '' ? $address : '-',
                    'charity_rate' => $charityRate,
                    'bca_account_number' => $bcaNo !== '' ? $bcaNo : null,
                    'bca_account_name' => $bcaName !== '' ? $bcaName : null,
                    'is_active' => true,
                ];
            }

            return response()->json([
                'status' => 'success',
                'year' => $targetYear,
                'valid_rows' => $validRows,
                'invalid_rows' => $invalidRows,
            ]);
        } catch (\Throwable $e) {
            Log::error('Error previewing supplier bulk import: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal membaca file Excel vendor.',
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $targetYear = (int) $request->input('year', now()->year);
        $maxNo = Supplier::maxNoForYear($targetYear);

        $validated = $request->validate([
            'year' => 'required|integer|min:2020|max:2099',
            'copy_products' => 'nullable|boolean',
            'suppliers' => 'required|array|min:1',
            'suppliers.*.source_supplier_id' => 'nullable|integer|exists:supplier,id',
            'suppliers.*.no' => "required|integer|min:1|max:{$maxNo}",
            'suppliers.*.name' => 'required|string|max:255',
            'suppliers.*.contact' => 'nullable|string|max:255',
            'suppliers.*.address' => 'nullable|string|max:500',
            'suppliers.*.charity_rate' => 'required|numeric|min:0|max:100',
            'suppliers.*.bca_account_number' => 'nullable|string|max:100',
            'suppliers.*.bca_account_name' => 'nullable|string|max:255',
            'suppliers.*.is_active' => 'nullable|boolean',
            'suppliers.*.products' => 'nullable|array',
            'suppliers.*.products.*.name' => 'required|string|max:255',
            'suppliers.*.products.*.category_id' => 'required|integer|exists:product_category,id',
            'suppliers.*.products.*.selling_price' => 'required|numeric|min:1',
            'suppliers.*.products.*.barcode_quota' => 'nullable|integer|min:1',
            'suppliers.*.products.*.is_selling' => 'nullable|boolean',
        ]);

        $year = (int) $validated['year'];
        $copyProducts = (bool) ($validated['copy_products'] ?? false);
        $numbers = array_column($validated['suppliers'], 'no');

        if (count($numbers) !== count(array_unique($numbers))) {
            return response()->json([
                'status' => 'error',
                'message' => 'Terdapat nomor vendor yang duplikat pada daftar input.',
            ], 422);
        }

        $conflicts = Supplier::where('year', $year)
            ->whereIn('no', $numbers)
            ->pluck('no')
            ->all();

        if (! empty($conflicts)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Nomor vendor berikut sudah ada di tahun '.$year.': '.implode(', ', $conflicts),
            ], 422);
        }

        try {
            $result = DB::transaction(function () use ($validated, $year, $copyProducts) {
                $count = 0;
                $copiedProductsCount = 0;
                $barcodeGenerator = new BarcodeGenerator;

                foreach ($validated['suppliers'] as $row) {
                    $supplier = Supplier::create([
                        'year' => $year,
                        'no' => (int) $row['no'],
                        'name' => trim($row['name']),
                        'contact' => ! empty(trim((string) ($row['contact'] ?? ''))) ? trim($row['contact']) : '-',
                        'address' => ! empty(trim((string) ($row['address'] ?? ''))) ? trim($row['address']) : '-',
                        'charity_rate' => (float) $row['charity_rate'],
                        'bca_account_number' => ! empty(trim((string) ($row['bca_account_number'] ?? ''))) ? trim($row['bca_account_number']) : null,
                        'bca_account_name' => ! empty(trim((string) ($row['bca_account_name'] ?? ''))) ? trim($row['bca_account_name']) : null,
                        'is_active' => $row['is_active'] ?? true,
                    ]);
                    $count++;

                    if ($copyProducts) {
                        if (array_key_exists('products', $row) && is_array($row['products'])) {
                            $charityRate = (float) $row['charity_rate'];
                            foreach ($row['products'] as $p) {
                                $sellingPrice = (float) $p['selling_price'];
                                $returnPrice = (int) round($sellingPrice * (1 - ($charityRate / 100)));
                                $newBarcode = $barcodeGenerator->generate($supplier->no, $year);
                                Product::create([
                                    'supplier_id' => $supplier->id,
                                    'category_id' => (int) $p['category_id'],
                                    'name' => trim($p['name']),
                                    'barcode_quota' => max(1, (int) ($p['barcode_quota'] ?? 1)),
                                    'selling_price' => $sellingPrice,
                                    'initial_quantity' => 0,
                                    'stock_quantity' => 0,
                                    'return_price' => $returnPrice,
                                    'barcode' => $newBarcode,
                                    'is_selling' => $p['is_selling'] ?? true,
                                ]);
                                $copiedProductsCount++;
                            }
                        } elseif (! empty($row['source_supplier_id'])) {
                            $sourceProducts = Product::where('supplier_id', (int) $row['source_supplier_id'])->get();
                            foreach ($sourceProducts as $srcProduct) {
                                $newBarcode = $barcodeGenerator->generate($supplier->no, $year);
                                Product::create([
                                    'supplier_id' => $supplier->id,
                                    'category_id' => $srcProduct->category_id,
                                    'name' => $srcProduct->name,
                                    'barcode_quota' => $srcProduct->barcode_quota,
                                    'selling_price' => $srcProduct->selling_price,
                                    'initial_quantity' => 0,
                                    'stock_quantity' => 0,
                                    'return_price' => $srcProduct->return_price,
                                    'barcode' => $newBarcode,
                                    'is_selling' => $srcProduct->is_selling,
                                ]);
                                $copiedProductsCount++;
                            }
                        }
                    }
                }

                return [
                    'suppliers' => $count,
                    'products' => $copiedProductsCount,
                ];
            });

            Log::info('Bulk suppliers created', [
                'user_id' => auth()->id(),
                'year' => $year,
                'count' => $result['suppliers'],
                'copied_products' => $result['products'],
            ]);

            $msg = "{$result['suppliers']} vendor berhasil ditambahkan untuk tahun {$year}.";
            if ($result['products'] > 0) {
                $msg .= " ({$result['products']} menu ikut disalin.)";
            }

            return response()->json([
                'status' => 'success',
                'message' => $msg,
                'created_count' => $result['suppliers'],
                'copied_products_count' => $result['products'],
            ]);
        } catch (\Throwable $e) {
            Log::error('Error storing bulk suppliers: '.$e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menyimpan data bulk vendor.',
            ], 500);
        }
    }
}
