<?php

namespace App\Http\Controllers;
// Request

use Inertia\Inertia;
use Inertia\Response;
// Model
use App\Models\Product;
// Library
use App\Models\Supplier;
use Milon\Barcode\DNS1D;
use Illuminate\Http\Request;
use App\Models\ProductCategory;
use Illuminate\Support\Facades\Log;
use Milon\Barcode\Facades\DNS1DFacade;
use App\Http\Requests\ProductCreateRequest;
use App\Http\Requests\ProductUpdateRequest;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Backsite/MasterData/Product/Index');
    }

    public function create()
    {
        $category = ProductCategory::all();
        $supplier = Supplier::all();

        return Inertia::render('Backsite/MasterData/Product/Create', [
            'categories' => $category,
            'suppliers' => $supplier
        ]);
    }

    public function store(ProductCreateRequest $request)
    {
        $validated = $request->validated();
        $barcode = $this->generateBarcode($validated['supplier_id']);

        Product::create([
            'category_id' => $validated['category_id'],
            'supplier_id' => $validated['supplier_id'],
            'name' => $validated['name'],
            'selling_price' => $validated['selling_price'],
            'initial_quantity' => $validated['stock_quantity'],
            'stock_quantity' => $validated['stock_quantity'],
            'return_price' => $validated['return_price'],
            'barcode' => $barcode,
        ]);
    }

    public function edit(Product $id)
    {
        $product = Product::with(['product_category', 'supplier'])->find($id->id);
        $category = ProductCategory::all();
        return Inertia::render('Backsite/MasterData/Product/Edit', [
            'product' => $product,
            'categories' => $category
        ]);
    }

    public function update(ProductUpdateRequest $request, Product $id)
    {
        // dd($request);

        $validated = $request->validated();
        $id->update([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'selling_price' => $validated['selling_price'],
            'stock_quantity' => $validated['stock_quantity'],
            'initial_quantity' => $validated['stock_quantity'],
            'return_price' => $validated['return_price'],
        ]);
    }

    public function updateIsSelling(Request $request, Product $id)
    {
        try {
            $id->update([
                'is_selling' => $request->is_selling,
            ]);
        } catch (\Throwable $e) {
            Log::error($e->getMessage());
        }
    }

    public function delete(Product $id)
    {
        // dd($id);
        $id->forceDelete();
        return redirect()->back();
    }

    public function printBarcodeFixedQuantity(Product $id)
    {
        // Get supplier and category relationship
        $id->load('supplier', 'product_category');

        $barcodes = [];

        // Generate barcode for the product (you can use product code or other identifiers)
        for ($i = 1; $i <= $id->initial_quantity; $i++) {
            $barcodes[] = (new DNS1D)->getBarcodePNG($id->barcode, 'C128');
        }

        // Return barcode as an image
        return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Multi', [
            'product' => $id,
            'barcodes' => $barcodes
        ]);
    }

    public function printMultiBarcode(Request $request, Product $id)
    {
        $request->validate([
            'count' => 'required|integer|min:1',
        ]);

        // Get supplier and category relationship
        $id->load('supplier', 'product_category');

        $barcodes = [];

        // Generate barcode for the product (you can use product code or other identifiers)
        for ($i = 1; $i <= $request->count; $i++) {
            $barcodes[] = (new DNS1D)->getBarcodePNG($id->barcode, 'c128');
        }

        return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Multi', [
            'product' => $id,
            'barcodes' => $barcodes
        ]);
    }

    public function sell_all()
    {
        // make all is_selling true
        try {
            if (Product::where('is_selling', true)->exists()) {
                try {
                    Product::where('is_selling', true)->update(['is_selling' => false]);
                    return response()->json([
                        'message' => 'Success to update all products to not for sale.',
                        'status' => 'selling_false',
                    ], 200);
                } catch (\Throwable $e) {
                    Log::error($e->getMessage());
                    return response()->json([
                        'message' => 'Failed to update all products to not for sale.',
                        'status' => 'error',
                    ]);
                }
            } elseif (Product::where('is_selling', false)->where('stock_quantity', '>', 0)->exists()) {
                try {
                    Product::where('is_selling', false)->where('stock_quantity', '>', 0)->update(['is_selling' => true]);
                    return response()->json([
                        'message' => 'Failed to update all products to sell.',
                        'status' => 'selling_true',
                    ], 200);
                } catch (\Throwable $e) {
                    Log::error($e->getMessage());
                    return response()->json([
                        'message' => 'Failed to update all products to sell.',
                        'status' => 'error',
                    ]);
                }
            }
            // Product::where('is_selling', false)->where('stock_quantity', '>', 0)->update(['is_selling' => true]);
        } catch (\Throwable $e) {
            Log::error($e->getMessage());
            return response()->json([
                'message' => 'Failed to update all products to sell.',
                'status' => 'error',
            ], 500);
        }
    }

    public function sync()
    {
        // Retrieve products where `initial_quantity` and `barcode_quota` are not equal
        $products = Product::whereColumn('initial_quantity', '!=', 'barcode_quota')->get();

        // dd($products->toJson(JSON_PRETTY_PRINT));
        // Update `barcode_quota` to match `initial_quantity`
        foreach ($products as $product) {
            $product->update([
                'barcode_quota' => $product->initial_quantity,
            ]);
        }
    }

    public function resetProductQuantities()
    {
        try {
            // Step 1: Backup current product data for auditing (optional)
            $products = Product::all(['id', 'name', 'stock_quantity', 'initial_quantity']);
            Log::info('Backup of product quantities before reset:', $products->toArray());

            // Step 2: Reset stock_quantity and initial_quantity to 0
            Product::query()->update([
                'stock_quantity' => 0,
                'initial_quantity' => 0,
            ]);

            // Step 3: Log success message
            Log::info('All product quantities have been reset to 0.');

            return response()->json([
                'message' => 'Product quantities have been successfully reset.',
            ], 200);
        } catch (\Throwable $e) {
            // Log error and return response
            Log::error('Error resetting product quantities: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to reset product quantities.',
            ], 500);
        }
    }

    // API
    public function apiGetList()
    {
        return Product::with(['supplier', 'product_category'])->get();
    }

    public function apiGetItem($barcode)
    {
        $data = $this->measureExecutionTime(
            function () use ($barcode) {

                $product = Product::select(['id', 'name', 'selling_price', 'stock_quantity', 'is_selling', 'supplier_id', 'category_id'])->where('barcode', $barcode)->with(['supplier:id,name', 'product_category:id,name'])->first();
                if ($product) {
                    return response()->json($product);
                } else {
                    return response()->json(['error' => 'Product not found'], 404);
                }
            }
        );

        return response()->json([
            'transactions' => $data['result'],
            'time' => $data['execution_time'],
        ], 200); // Return as JSON
    }

    public function apiFetchProduct()
    {
        return Product::select(['id', 'name', 'selling_price', 'stock_quantity', 'supplier_id', 'category_id'])->where('is_selling', true)->where('stock_quantity', '>', 0)->with(['supplier:id,name', 'product_category:id,name'])->get()->groupBy('product_category.name');
    }

    // Function here
    function generateBarcode($supplierId)
    {
        // Find the latest product for the supplier
        $lastProduct = Product::where('supplier_id', $supplierId)
            ->orderBy('id', 'desc') // Assuming `id` is sequential
            ->first();

        // Determine the next sequential number
        $nextSequence = $lastProduct
            ? intval(substr($lastProduct->barcode, -3)) + 1
            : 1; // Start at 1 if no products exist

        // Generate the barcode: "125" + supplier ID (padded to 2 digits) + sequence (padded to 4 digits)
        return sprintf('125%02d%04d', $supplierId, $nextSequence);
    }

    function measureExecutionTime(callable $callback)
    {
        $start = microtime(true);
        $result = $callback(); // Execute the passed function
        $executionTime = microtime(true) - $start;

        return [
            'result' => $result, // Return the query result or output of the callback
            'execution_time' => $executionTime, // Return the execution time
        ];
    }
}
