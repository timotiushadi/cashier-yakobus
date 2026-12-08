<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Supplier;
use App\Services\BarcodeGenerator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class ProductBulkController extends Controller
{
    public function index()
    {
        $currentYear = now()->year;
        $nextYear = $currentYear + 1;

        $suppliers = Supplier::whereIn('year', [$currentYear, $nextYear])
            ->orderByDesc('year')
            ->orderBy('no')
            ->get(['id', 'no', 'year', 'name', 'charity_rate', 'is_active']);

        $categories = ProductCategory::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Backsite/MasterData/Product/BulkInput', [
            'currentYear' => $currentYear,
            'defaultTargetYear' => $nextYear,
            'suppliers' => $suppliers,
            'categories' => $categories,
        ]);
    }

    public function sourceProducts(Request $request)
    {
        $request->validate([
            'supplier_id' => 'required|integer|exists:supplier,id',
            'source_year' => 'nullable|integer|min:2020|max:2099',
        ]);

        $targetSupplier = Supplier::findOrFail($request->input('supplier_id'));
        $sourceYear = (int) $request->input('source_year', $targetSupplier->year - 1);

        // Match previous year's supplier by vendor number first, then by exact name
        $sourceSupplier = Supplier::where('year', $sourceYear)
            ->where(function ($q) use ($targetSupplier) {
                $q->where('no', $targetSupplier->no)
                    ->orWhereRaw('LOWER(TRIM(name)) = ?', [mb_strtolower(trim($targetSupplier->name))]);
            })
            ->first();

        if (! $sourceSupplier) {
            return response()->json([
                'status' => 'success',
                'source_supplier' => null,
                'products' => [],
            ]);
        }

        $products = Product::where('supplier_id', $sourceSupplier->id)
            ->orderBy('name')
            ->get(['id', 'name', 'category_id', 'selling_price', 'next_selling_price', 'barcode_quota'])
            ->map(function ($p) {
                return [
                    'name' => $p->name,
                    'category_id' => $p->category_id,
                    'selling_price' => (int) ($p->next_selling_price ?? $p->selling_price),
                    'barcode_quota' => (int) ($p->barcode_quota ?: 1),
                ];
            });

        return response()->json([
            'status' => 'success',
            'source_supplier' => [
                'id' => $sourceSupplier->id,
                'no' => $sourceSupplier->no,
                'name' => $sourceSupplier->name,
                'year' => $sourceSupplier->year,
            ],
            'products' => $products,
        ]);
    }

    public function store(Request $request, BarcodeGenerator $barcodeGenerator)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|integer|exists:supplier,id',
            'products' => 'required|array|min:1',
            'products.*.name' => 'required|string|max:255',
            'products.*.category_id' => 'required|integer|exists:product_category,id',
            'products.*.selling_price' => 'required|numeric|min:1',
            'products.*.barcode_quota' => 'nullable|integer|min:1',
        ]);

        try {
            $supplier = Supplier::findOrFail($validated['supplier_id']);
            $charityRate = (float) ($supplier->charity_rate ?? 0);
            $isFutureYear = $supplier->year > now()->year;

            $created = DB::transaction(function () use ($validated, $supplier, $charityRate, $isFutureYear, $barcodeGenerator) {
                $count = 0;

                foreach ($validated['products'] as $item) {
                    $price = (float) $item['selling_price'];
                    $returnPrice = floor($price * (1 - $charityRate / 100));

                    Product::create([
                        'supplier_id' => $supplier->id,
                        'category_id' => $item['category_id'],
                        'name' => trim($item['name']),
                        'selling_price' => $price,
                        'return_price' => $returnPrice,
                        'barcode_quota' => (int) ($item['barcode_quota'] ?? 1),
                        'initial_quantity' => 0,
                        'stock_quantity' => 0,
                        'barcode' => $barcodeGenerator->generate($supplier->no, $supplier->year),
                        'is_selling' => false,
                        'pending_activation' => $isFutureYear,
                    ]);
                    $count++;
                }

                return $count;
            });

            Log::info('Bulk products created', [
                'user_id' => auth()->id(),
                'supplier_id' => $supplier->id,
                'year' => $supplier->year,
                'count' => $created,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => "{$created} produk berhasil ditambahkan untuk {$supplier->name} (Tahun {$supplier->year}).",
                'created_count' => $created,
            ]);
        } catch (\Throwable $e) {
            Log::error('Error storing bulk products: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menyimpan data bulk produk.',
            ], 500);
        }
    }
}
