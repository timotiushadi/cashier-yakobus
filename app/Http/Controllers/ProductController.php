<?php

namespace App\Http\Controllers;
// Request

use App\Http\Requests\CsvUploadRequest;
use Inertia\Inertia;
use Inertia\Response;
// Model
use App\Models\Product;
// Library
use App\Models\Supplier;
use Milon\Barcode\DNS1D;
use Illuminate\Http\Request;
use App\Models\ProductCategory;
use Illuminate\Support\FacadesLog;
use Milon\Barcode\Facades\DNS1DFacade;
use App\Http\Requests\ProductCreateRequest;
use App\Http\Requests\ProductUpdateRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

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
        try {
            $validated = $request->validated();

            // Log the creation attempt
            Log::info("Creating new product", [
                'user_id' => auth()->id(),
                'supplier_id' => $validated['supplier_id'],
                'data' => $validated,
            ]);

            // Generate barcode
            $barcode = $this->generateBarcode($validated['supplier_id']);

            // Create the product
            $product = Product::create([
                'category_id' => $validated['category_id'],
                'supplier_id' => $validated['supplier_id'],
                'name' => $validated['name'],
                'selling_price' => $validated['selling_price'],
                'initial_quantity' => $validated['stock_quantity'],
                'stock_quantity' => $validated['stock_quantity'],
                'return_price' => $validated['return_price'],
                'barcode_quota' => $validated['barcode_quota'],
                'barcode' => $barcode,
            ]);

            // Log success
            Log::info("Product created successfully", [
                'product_id' => $product->id,
                'user_id' => auth()->id(),
                'supplier_id' => $validated['supplier_id'],
            ]);

            return back()->with([
                'success' => 'Product created successfully.'
            ]);
        } catch (\Throwable $e) {
            // Log error details
            Log::error("Failed to create product", [
                'user_id' => auth()->id(),
                'supplier_id' => $validated['supplier_id'],
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->withErrors([
                'error' => 'An error occurred while creating the product. Please try again.'
            ]);
        }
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
        try {
            $validated = $request->validated();

            // Log update attempt
            Log::info("Updating product", [
                'product_id' => $id->id,
                'user_id' => auth()->id(),
                'data' => $validated,
            ]);

            // Update product
            $id->update([
                'category_id' => $validated['category_id'],
                'name' => $validated['name'],
                'selling_price' => $validated['selling_price'],
                'stock_quantity' => $validated['stock_quantity'],
                'initial_quantity' => $validated['initial_quantity'],
                'return_price' => $validated['return_price'],
                'barcode_quota' => $validated['barcode_quota'],
            ]);

            // Log successful update
            Log::info("Product updated successfully", [
                'product_id' => $id->id,
                'user_id' => auth()->id(),
            ]);

            return back()->with([
                'success' => 'Product updated successfully.'
            ]);
        } catch (\Throwable $e) {
            // Log error details
            Log::error("Failed to update product", [
                'product_id' => $id->id,
                'user_id' => auth()->id(),
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->withErrors([
                'error' => 'An error occurred while updating the product. Please try again.'
            ]);
        }
    }

    public function updateIsSelling(Request $request, Product $id)
    {
        try {
            // Validate the input
            $request->validate([
                'is_selling' => 'required|boolean',
            ]);

            // Update the product's selling status
            $id->update([
                'is_selling' => $request->is_selling,
            ]);

            // Log the success
            Log::info('Product selling status updated successfully', [
                'product_id' => $id->id,
                'is_selling' => $request->is_selling,
            ]);

            // Return a success response
            return response()->json([
                'status' => 'success',
                'message' => 'Product selling status updated successfully',
                'data' => [
                    'product_id' => $id->id,
                    'is_selling' => $id->is_selling,
                ],
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Log validation errors
            Log::warning('Validation failed for updating product selling status', [
                'errors' => $e->errors(),
                'product_id' => $id->id,
            ]);

            // Return a validation error response
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Throwable $e) {
            // Log unexpected errors
            Log::error('Failed to update product selling status', [
                'error' => $e->getMessage(),
                'product_id' => $id->id,
                'request_data' => $request->all(),
            ]);

            // Return a generic error response
            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while updating the product selling status',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function delete(Product $id)
    {
        try {
            // Attempt to delete the product
            $id->forceDelete();

            // Log successful deletion
            Log::info('Product deleted successfully.', [
                'product_id' => $id->id,
                'product_name' => $id->name,
            ]);

            return redirect()->back()->with('success', 'Product deleted successfully.');
        } catch (\Throwable $e) {
            // Log error details
            Log::error('Failed to delete product.', [
                'product_id' => $id->id,
                'product_name' => $id->name,
                'error_message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Redirect back with error message
            return redirect()->back()->with('error', 'Failed to delete product. Please try again later.');
        }
    }


    public function printBarcodeFixedQuantity(Product $id)
    {
        try {
            // Load supplier and category relationships
            $id->load('supplier', 'product_category');

            $barcodes = [];

            // Generate barcodes
            for ($i = 1; $i <= $id->barcode_quota; $i++) {
                try {
                    $barcodes[] = (new DNS1D)->getBarcodePNG($id->barcode, 'C128');
                } catch (\Throwable $e) {
                    Log::error("Error generating barcode for product ID {$id->id} on iteration {$i}: {$e->getMessage()}");
                }
            }

            // Return barcode as an image
            return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Multi', [
                'product' => $id,
                'barcodes' => $barcodes,
            ]);
        } catch (\Throwable $e) {
            Log::error("Error in printBarcodeFixedQuantity for product ID {$id->id}: {$e->getMessage()}");

            // Return a friendly error response
            return back()->withErrors([
                'message' => 'Failed to generate barcodes. Please try again later.',
            ]);
        }
    }

    public function printMultiBarcode(Request $request, Product $id)
    {
        try {
            // Validate the request input
            $validated = $request->validate([
                'count' => 'required|integer|min:1',
            ]);

            // Load supplier and category relationships
            $id->load('supplier', 'product_category');

            $barcodes = [];

            // Generate barcodes
            for ($i = 1; $i <= $validated['count']; $i++) {
                try {
                    $barcodes[] = (new DNS1D)->getBarcodePNG($id->barcode, 'C128');
                } catch (\Throwable $e) {
                    Log::error("Error generating barcode for product ID {$id->id} on iteration {$i}: {$e->getMessage()}");
                }
            }

            // Render the barcode view
            return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Multi', [
                'product' => $id,
                'barcodes' => $barcodes,
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::warning("Validation failed for printMultiBarcode: {$e->getMessage()}");

            // Return validation errors with a friendly response
            return back()->withErrors($e->errors())->withInput();
        } catch (\Throwable $e) {
            Log::error("Error in printMultiBarcode for product ID {$id->id}: {$e->getMessage()}");

            // Return a general error message to the user
            return back()->withErrors([
                'message' => 'Failed to generate barcodes. Please try again later.',
            ]);
        }
    }

    public function sell_all()
    {
        try {
            // Check if any products are currently for sale
            if (Product::where('is_selling', true)->exists()) {
                try {
                    // Update all products to not for sale
                    Product::where('is_selling', true)->update(['is_selling' => false]);

                    Log::info('All products updated to not for sale.');

                    return response()->json([
                        'message' => 'Success: All products are now not for sale.',
                        'status' => 'selling_false',
                    ], 200);
                } catch (\Throwable $e) {
                    Log::error('Error while setting products to not for sale: ' . $e->getMessage(), [
                        'trace' => $e->getTraceAsString()
                    ]);

                    return response()->json([
                        'message' => 'Failed to update all products to not for sale.',
                        'status' => 'error',
                    ], 500);
                }
            }

            // Check if any products are not for sale but have stock available
            if (Product::where('is_selling', false)
                // ->where('stock_quantity', '>', 0)
                ->exists()
            ) {
                try {
                    // Update all products with stock to for sale
                    Product::where('is_selling', false)
                        // ->where('stock_quantity', '>', 0)
                        ->update(['is_selling' => true]);

                    Log::info('All products with stock updated to for sale.');

                    return response()->json([
                        'message' => 'Success: All products with stock are now for sale.',
                        'status' => 'selling_true',
                    ], 200);
                } catch (\Throwable $e) {
                    Log::error('Error while setting products to for sale: ' . $e->getMessage(), [
                        'trace' => $e->getTraceAsString()
                    ]);

                    return response()->json([
                        'message' => 'Failed to update all products to for sale.',
                        'status' => 'error',
                    ], 500);
                }
            }

            // No updates were performed
            Log::info('No products updated. No matching conditions.');

            return response()->json([
                'message' => 'No products were updated. No matching conditions.',
                'status' => 'no_action',
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Critical error in sell_all method: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'message' => 'An unexpected error occurred while updating products.',
                'status' => 'error',
            ], 500);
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
                'status' => 'success',
                'message' => 'Product quantities have been successfully reset.',
            ], 200);
        } catch (\Throwable $e) {
            // Log error and return response
            Log::error('Error resetting product quantities: ' . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to reset product quantities.',
            ], 500);
        }
    }

    public function printSellingProductBarcode(Request $request)
    {

        $month = $request->month;

        // Fetch suppliers with their products
        $suppliers = Supplier::with(['product' => function ($query) {
            $query->where('is_selling', true);
        }])->get();

        $totalProducts = Product::where('is_selling', 1)->count();
        $not_selling = Product::where('is_selling', 0)->count();

        $barcodes = [];

        foreach ($suppliers as $supplier) {
            foreach ($supplier->product as $product) {
                // Iterate for the total count of `barcode_quota`
                for ($i = 0; $i < $product->barcode_quota; $i++) {
                    $barcodes[$supplier->id][] = [
                        'supplier' => $supplier->name,
                        'product' => $product->name,
                        'barcode' => $product->barcode,
                        'barcode_image' => (new DNS1D)->getBarcodePNG($product->barcode, 'C128'), // Assuming this is a valid barcode
                        'selling_price' => $product->selling_price,
                        'id' => $product->id,
                    ];
                }
            }
        }

        return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Selling', [
            'supplier' => $suppliers,
            'barcodes' => $barcodes,
            'total_products' => $totalProducts,
            'not_selling' => $not_selling,
            'month' => $month,
        ]);
    }

    // API
    public function apiGetList()
    {
        return Product::with(['supplier', 'product_category'])
            ->orderby('supplier_id', 'asc')
            ->get();
    }

    public function apiGetItem($barcode)
    {
        // $data = $this->measureExecutionTime(
        //     function () use ($barcode) {

        //         $product = Product::select(['id', 'name', 'selling_price', 'stock_quantity', 'is_selling', 'supplier_id', 'category_id'])->where('barcode', $barcode)->with(['supplier:id,name', 'product_category:id,name'])->first();
        //         if ($product) {
        //             return response()->json($product);
        //         } else {
        //             return response()->json(['error' => 'Product not found'], 404);
        //         }
        //     }
        // );

        // return response()->json([
        //     'transactions' => $data['result'],
        //     'time' => $data['execution_time'],
        // ], 200); // Return as JSON

        // Improved with caching
        $data = $this->measureExecutionTime(function () use ($barcode) {
            // Try to get product details from cache
            $product = Cache::remember("product_{$barcode}", 600, function () use ($barcode) {
                return Product::select(['id', 'name', 'selling_price', 'supplier_id', 'category_id'])
                    ->where('barcode', $barcode)
                    ->with(['supplier:id,name', 'product_category:id,name'])
                    ->first();
            });

            if (!$product) {
                return response()->json(['error' => 'Product not found'], 404);
            }

            // Fetch stock dynamically (avoid caching)
            $stock = Cache::get("stock_{$barcode}");

            if ($stock === null) {
                $stock = Product::where('barcode', $barcode)->value('stock_quantity');
                Cache::put("stock_{$barcode}", $stock, 10); // Short-lived cache
            }

            // Add stock quantity dynamically
            $product->stock_quantity = $stock;

            return response()->json($product);
        });

        return response()->json([
            'transactions' => $data['result'],
            'time' => $data['execution_time'],
        ], 200);
    }

    public function apiFetchProduct()
    {
        return Product::select(['id', 'name', 'selling_price', 'stock_quantity', 'supplier_id', 'category_id'])->where('is_selling', true)->where('stock_quantity', '>', 0)->with(['supplier:id,name', 'product_category:id,name'])->get()->groupBy('product_category.name');
    }

    // Function here
    function generateBarcode($supplierId)
    {
        try {
            // Find the latest product for the supplier
            $lastProduct = Product::where('supplier_id', $supplierId)
                ->orderBy('id', 'desc') // Assuming `id` is sequential
                ->first();

            // Determine the next sequential number
            $nextSequence = $lastProduct
                ? intval(substr($lastProduct->barcode, -3)) + 1
                : 1; // Start at 1 if no products exist

            // Generate the barcode: "125" + supplier ID (padded to 2 digits) + sequence (padded to 4 digits)
            $barcode = sprintf('125%02d%03d', $supplierId, $nextSequence);

            Log::info("Generated barcode for supplier ID {$supplierId}: {$barcode}");

            return $barcode;
        } catch (\Throwable $e) {
            Log::error("Error generating barcode for supplier ID {$supplierId}: {$e->getMessage()}");
            throw new \Exception('Failed to generate barcode. Please try again.');
        }
    }

    function measureExecutionTime(callable $callback)
    {
        try {
            $start = microtime(true);
            $result = $callback(); // Execute the passed function
            $executionTime = microtime(true) - $start;

            Log::info("Callback executed in {$executionTime} seconds.");

            return [
                'result' => $result, // Return the query result or output of the callback
                'execution_time' => $executionTime, // Return the execution time
            ];
        } catch (\Throwable $e) {
            Log::error("Error measuring execution time: {$e->getMessage()}");
            throw new \Exception('Failed to measure execution time. Please try again.');
        }
    }
}
