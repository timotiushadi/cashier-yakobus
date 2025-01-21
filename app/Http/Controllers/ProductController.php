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
use Illuminate\Support\FacadesLog;
use Milon\Barcode\Facades\DNS1DFacade;
use App\Http\Requests\ProductCreateRequest;
use App\Http\Requests\ProductUpdateRequest;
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
        $validated = $request->validated();

        try {
            // Attempt to generate a barcode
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
                'barcode' => $barcode,
            ]);

            // Log success
            Log::info('Product created successfully', [
                'product_id' => $product->id,
                'supplier_id' => $validated['supplier_id'],
            ]);

            // Return a success response
            return response()->json([
                'status' => 'success',
                'message' => 'Product created successfully',
                'data' => $product,
            ], 201);
        } catch (\Throwable $e) {
            // Log the error
            Log::error('Failed to create product', [
                'error' => $e->getMessage(),
                'supplier_id' => $validated['supplier_id'],
                'request_data' => $validated,
            ]);

            // Return an error response
            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while creating the product',
                'error' => $e->getMessage(),
            ], 500);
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
        $validated = $request->validated();

        try {
            // Attempt to update the product
            $id->update([
                'category_id' => $validated['category_id'],
                'name' => $validated['name'],
                'selling_price' => $validated['selling_price'],
                'stock_quantity' => $validated['stock_quantity'],
                'initial_quantity' => $validated['stock_quantity'],
                'return_price' => $validated['return_price'],
            ]);

            // Log success
            Log::info('Product updated successfully', [
                'product_id' => $id->id,
                'updated_data' => $validated,
            ]);

            // Return a success response
            return response()->json([
                'status' => 'success',
                'message' => 'Product updated successfully',
                'data' => $id,
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error('Failed to update product', [
                'error' => $e->getMessage(),
                'product_id' => $id->id,
                'validated_data' => $validated,
            ]);

            // Return an error response
            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while updating the product',
                'error' => $e->getMessage(),
            ], 500);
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
            for ($i = 1; $i <= $id->initial_quantity; $i++) {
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
            if (Product::where('is_selling', false)->where('stock_quantity', '>', 0)->exists()) {
                try {
                    // Update all products with stock to for sale
                    Product::where('is_selling', false)->where('stock_quantity', '>', 0)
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


    public function sync()
    {
        try {
            // Retrieve products where `initial_quantity` and `barcode_quota` are not equal
            $products = Product::whereColumn('initial_quantity', '!=', 'barcode_quota')->get();

            if ($products->isEmpty()) {
                Log::info("No products found for synchronization. All records are up to date.");
                return response()->json([
                    'message' => 'All products are already synchronized.',
                    'status' => 'success',
                ], 200);
            }

            foreach ($products as $product) {
                try {
                    // Update `barcode_quota` to match `initial_quantity`
                    $product->update([
                        'barcode_quota' => $product->initial_quantity,
                    ]);

                    Log::info("Synchronized product ID {$product->id}: barcode_quota updated to {$product->initial_quantity}");
                } catch (\Throwable $e) {
                    Log::error("Failed to synchronize product ID {$product->id}: {$e->getMessage()}");
                }
            }

            return response()->json([
                'message' => 'Synchronization completed successfully.',
                'status' => 'success',
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error during product synchronization: {$e->getMessage()}");

            return response()->json([
                'message' => 'An error occurred during synchronization.',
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

    public function seedNewUpdatedCsv()
    {
        try {
            // Step 1: Backup current product data for auditing (optional)
            $products = Product::all(['id', 'name', 'selling_price', 'return_price', 'barcode_quota']);
            Log::info('Backup of product quantities before reset:', $products->toArray());

            // Step 2: Loop through the CSV file and update the products
            $csvFile = fopen(base_path('public/DATA_STIKER_BARCODE_FEB.csv'), 'r');

            // Skip the header row
            fgetcsv($csvFile);

            \DB::transaction(function () use ($csvFile) {
                while (($row = fgetcsv($csvFile, 1000, ';')) !== FALSE) {
                    // Map category to ID
                    $categoryMap = [
                        'MINUMAN' => 1,
                        'MAKANAN' => 2,
                        'SNACK' => 3,
                        'KUE' => 4,
                        'NASI' => 5,
                        'LAUK' => 6,
                        'DESSERT' => 7,
                        'SAYURAN' => 8,
                        'LAIN-LAIN' => 9,
                    ];

                    $category = isset($categoryMap[$row[3]]) ? $categoryMap[$row[3]] : null;

                    // Log if category is null
                    if (is_null($category)) {
                        \Log::warning('Category not found for product: ' . trim($row[2]) . ' with raw category: ' . trim($row[3]));
                        continue; // Skip this entry if category is not found
                    }

                    // Find the product by barcode
                    $product = Product::where('barcode', trim($row[5]))->first();

                    if ($product) {
                        // Update existing product
                        $product->update([
                            'supplier_id' => (int)$row[0], // from column supplier_id
                            'category_id' => $category, // mapped category
                            'name' => trim($row[2]), // from column menu
                            'barcode_quota' => (int)$row[4], // from column barcode_quota
                            'selling_price' => (int)$row[6], // from column selling_price
                            'return_price' => (int)$row[7], // from column return_price
                        ]);
                    } else {
                        // Log if the product is not found
                        \Log::info('Product not found for barcode: ' . trim($row[5]));
                    }
                }
            });

            fclose($csvFile);
        } catch (\Throwable $e) {
            Log::error('Error seeding new products from CSV: ' . $e->getMessage());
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
            $barcode = sprintf('125%02d%04d', $supplierId, $nextSequence);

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
