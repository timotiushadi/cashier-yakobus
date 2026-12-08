<?php

namespace App\Http\Controllers;

use ZipArchive;
use Inertia\Inertia;
use App\Models\Product;
use App\Models\Supplier;
use Milon\Barcode\DNS1D;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use App\Models\ProductCategory;
use Illuminate\Support\Facades\Log;
use App\Http\Requests\SupplierCreateRequest;
use App\Http\Requests\SupplierUpdateRequest;
use App\Http\Requests\SupplierProductUpdateRequest;
use Illuminate\Validation\ValidationException;

class SupplierController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/MasterData/Supplier/Index');
    }

    public function create()
    {
        return Inertia::render('Backsite/MasterData/Supplier/Create');
    }

    public function store(SupplierCreateRequest $request)
    {
        try {
            $validated = $request->validated();

            $supplier = Supplier::create([
                'name' => $validated['name'],
                'contact' => $validated['contact'],
                'address' => $validated['address'],
                'bca_account_name' => $validated['bca_account_name'],
                'bca_account_number' => $validated['bca_account_number'],
                'charity_rate' => $validated['charity_rate'],
                'year' => $validated['year'],
                'no' => $validated['no'],
            ]);

            Log::info('Supplier created successfully', [
                'supplier_id' => $supplier->id,
                'name' => $supplier->name,
            ]);

            return response()->json([
                'message' => 'Supplier created successfully',
                'data' => $supplier
            ], 201);
        } catch (\Exception $e) {
            Log::error('Failed to create supplier', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'message' => 'Failed to create supplier',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function edit(Supplier $id)
    {
        $id->load('product');
        $id->product->makeHidden(['created_at', 'updated_at']);
        $categories = ProductCategory::all();
        return Inertia::render('Backsite/MasterData/Supplier/Edit', [
            'supplier' => $id,
            'categories' => $categories
        ]);
    }

    public function update(SupplierUpdateRequest $request, Supplier $supplier)
    {
        try {
            $validated = $request->validated();

            // Log the update request
            Log::info("Updating supplier", [
                'supplier_id' => $supplier->id,
                'user_id' => auth()->id(),
                'data' => $validated
            ]);

            $supplier->update([
                'name' => $validated['name'],
                'contact' => $validated['contact'],
                'address' => $validated['address'],
                'charity_rate' => $validated['charity_rate'],
                'no' => $validated['no'],
                'year' => $validated['year'],
                'bca_account_number' => $validated['bca_account_number'],
                'bca_account_name' => $validated['bca_account_name'],
                // Keep the current value when the field isn't sent, so
                // existing callers of this endpoint that don't know about
                // the flag yet don't accidentally deactivate a supplier.
                'is_active' => $validated['is_active'] ?? $supplier->is_active,
            ]);

            // Log successful update
            Log::info("Supplier updated successfully", [
                'supplier_id' => $supplier->id,
                'user_id' => auth()->id(),
            ]);

            return back()->with([
                'success' => 'Supplier updated successfully.'
            ]);
        } catch (\Exception $e) {
            // Log error details
            Log::error("Failed to update supplier", [
                'supplier_id' => $supplier->id,
                'user_id' => auth()->id(),
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->withErrors([
                'error' => 'Failed to update supplier. Please try again.'
            ]);
        }
    }

    public function updateSupplierProduct(SupplierProductUpdateRequest $request, Supplier $supplier)
    {
        try {
            $validated = $request->validated();

            DB::transaction(function () use ($validated, $supplier) {
                foreach ($validated['products'] as $productData) {
                    // Lock the row for the duration of the transaction to avoid
                    // races between concurrent bulk-update requests (issue #54).
                    $product = Product::where('id', $productData['id'])->lockForUpdate()->first();

                    if (!$product) {
                        // Log product not found error
                        Log::warning("Product not found", [
                            'product_id' => $productData['id'],
                            'user_id' => auth()->id(),
                        ]);

                        throw ValidationException::withMessages([
                            'error' => "Product with ID {$productData['id']} not found."
                        ]);
                    }

                    // Ownership check: a product sent in the payload must actually
                    // belong to the supplier this batch is scoped to, otherwise a
                    // hand-crafted payload could update another supplier's product
                    // (issue #54).
                    if ((int) $product->supplier_id !== (int) $supplier->id) {
                        Log::warning("Product does not belong to supplier", [
                            'product_id' => $productData['id'],
                            'supplier_id' => $supplier->id,
                            'user_id' => auth()->id(),
                        ]);

                        throw ValidationException::withMessages([
                            'error' => "Product with ID {$productData['id']} does not belong to this supplier."
                        ]);
                    }

                    $product->update([
                        'name' => $productData['name'],
                        'category_id' => $productData['category_id'],
                        'selling_price' => $productData['selling_price'],
                        'next_selling_price' => $productData['next_selling_price'] ?? null,
                        'stock_quantity' => $productData['stock_quantity'],
                        'barcode_quota' => $productData['barcode_quota'],
                        'initial_quantity' => $productData['stock_quantity'],
                        'return_price' => $productData['return_price'],
                        'is_selling' => $productData['is_selling'],
                    ]);

                    // Log successful update
                    Log::info("Product updated successfully", [
                        'product_id' => $product->id,
                        'user_id' => auth()->id(),
                    ]);
                }
            });

            return back()->with([
                'success' => 'Products updated successfully.'
            ]);
        } catch (ValidationException $e) {
            return back()->withErrors($e->errors());
        } catch (\Exception $e) {
            // Log unexpected errors
            Log::error("Error updating product", [
                'error' => $e->getMessage(),
                'user_id' => auth()->id(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->withErrors([
                'error' => 'An unexpected error occurred while updating the product.'
            ]);
        }
    }

    public function delete(Supplier $id)
    {
        DB::transaction(function () use ($id) {
            // Use soft delete to preserve historical transaction data (issue #22)
            $id->delete();
        });
    }

    public function printAllProductBarcode(Request $request)
    {

        $month = $request->month;
        $week = $request->week;
        $forNextPeriod = $request->boolean('for_next_period');

        // Fetch suppliers with their products. Was `whereNotIn('id', [72, 73])`
        // - a hardcoded leftover from development that permanently hid two
        // real suppliers (with real products) from this report/print
        // (issue #46). Now driven by the `is_active` flag instead, which
        // defaults to true, so both are included unless explicitly
        // deactivated.
        $suppliers = Supplier::with(['product'])->where('is_active', true)->get();

        $totalProducts = Product::whereHas('supplier', function ($query) {
            $query->where('is_active', true);
        })->count();

        $barcodes = [];

        foreach ($suppliers as $supplier) {
            foreach ($supplier->product as $product) {
                $price = ($forNextPeriod && $product->next_selling_price !== null)
                    ? $product->next_selling_price
                    : $product->selling_price;

                // Iterate for the total count of `barcode_quota`
                for ($i = 0; $i < $product->barcode_quota; $i++) {
                    $barcodes[$supplier->id][] = [
                        'supplier' => $supplier->name,
                        'product' => $product->name,
                        'barcode' => $product->barcode,
                        'barcode_image' => (new DNS1D)->getBarcodePNG($product->barcode, 'C128'), // Assuming this is a valid barcode
                        'selling_price' => $price,
                        'id' => $product->id,
                    ];
                }
            }
        }

        return Inertia::render('Backsite/MasterData/Supplier/All', [
            'supplier' => $suppliers,
            'barcodes' => $barcodes,
            'total_products' => $totalProducts,
            'month' => $month,
            'week' => $week,
        ]);
    }


    public function printAllSupplierProductBarcode(Request $request, Supplier $id)
    {
        $id->load('product');

        $forNextPeriod = $request->boolean('for_next_period');

        // dd($id);

        $barcodes = [];

        // Loop through each product and generate barcodes based on the product's quantity
        foreach ($id->product as $product) {
            $price = ($forNextPeriod && $product->next_selling_price !== null)
                ? $product->next_selling_price
                : $product->selling_price;

            // Generate barcode images for each quantity of the product
            for ($i = 0; $i < $product->stock_quantity; $i++) {
                $barcodes[] = [
                    'product_name' => $product->name,
                    'product_price' => $price,
                    'barcode_image' => (new DNS1D)->getBarcodePNG($product->barcode, 'C128'),
                    'barcode_number' => $product->barcode,
                ];
            }
        };

        // dd($barcodes);

        // Render the view with the barcodes for each product
        return Inertia::render('Backsite/MasterData/Supplier/Multi', [
            'supplier' => $id,
            'barcodes' => $barcodes
        ]);
    }

    public function exportSupplierProductBarcodes(Request $request, Supplier $id)
    {
        $id->load('product');

        $forNextPeriod = $request->boolean('for_next_period');

        // Define storage paths
        $basePath = storage_path('app/barcode');
        $tempFolder = "{$basePath}/supplier_{$id->id}";
        $zipFilePath = "{$basePath}/supplier_{$id->id}_barcodes.zip";

        // Make sure directories exist
        File::ensureDirectoryExists($tempFolder);

        $dns1d = new DNS1D();
        $dns1d->setStorPath(storage_path('framework/barcodes'));

        // 1️⃣ Generate barcodes for each product based on stock quantity
        foreach ($id->product as $product) {
            $total = max(1, (int) $product->stock_quantity);
            $price = ($forNextPeriod && $product->next_selling_price !== null)
                ? $product->next_selling_price
                : $product->selling_price;

            for ($i = 1; $i <= $total; $i++) {
                $safeName = preg_replace('/[^A-Za-z0-9_\-]/', '_', $product->name);
                $fileName = "{$safeName}_{$product->barcode}.png";
                $imgPath = "{$tempFolder}/{$fileName}";

                // Step 1: Create barcode base (PNG)
                $barcodeBase64 = $dns1d->getBarcodePNG($product->barcode, 'C128');
                $barcodeData = base64_decode($barcodeBase64);
                $barcode = imagecreatefromstring($barcodeData);

                $width = imagesx($barcode);
                $height = imagesy($barcode);

                // 🟦 Customize margins and border
                $margin = 10;         // space around barcode
                $borderThickness = 2; // 1–3 looks clean
                $extraTextHeight = 40;

                // New canvas with margins + text space
                $newWidth = $width + ($margin * 2);
                $newHeight = $height + $extraTextHeight + ($margin * 2);

                // Step 2: Create new canvas (extra height for text)
                // $canvasHeight = $height + 40; // more space for name + price
                $canvas = imagecreatetruecolor($newWidth, $newHeight);

                // Colors
                $white = imagecolorallocate($canvas, 255, 255, 255);
                $black = imagecolorallocate($canvas, 0, 0, 0);

                // Fill background
                imagefilledrectangle($canvas, 0, 0, $newWidth, $newHeight, $white);

                // 🟩 Draw border (top, bottom, left, right)
                for ($b = 0; $b < $borderThickness; $b++) {
                    imagerectangle($canvas, $b, $b, $newWidth - 1 - $b, $newHeight - 1 - $b, $black);
                }

                // Step 3: Copy barcode into canvas
                imagecopy($canvas, $barcode, $margin, $margin + 20, 0, 0, $width, $height);

                // Step 4: Add text
                $font = storage_path('app/font/roboto.ttf'); // adjust if needed
                $fontSize = 12;

                // 1st line: price and barcode number
                $priceText = number_format($price, 0, ',', '.');
                $topText = "{$priceText}        {$product->barcode}";
                imagettftext($canvas, $fontSize, 0, $margin + 5, $margin + 15, $black, $font, $topText);

                // 2nd line: product name and index
                $fontSize = 12;
                $maxWidth = $width - 60; // leave right margin
                $productName = $product->name;
                while (imagettfbbox($fontSize, 0, $font, $productName)[2] > $maxWidth) {
                    $productName = mb_substr($productName, 0, -1);
                }
                if (strlen($productName) < strlen($product->name)) {
                    $productName .= '...';
                }
                $bottomText = "{$productName}  {$i}";

                // $bottomText = "{$product->name}  {$i}";
                imagettftext($canvas, $fontSize, 0, $margin + 5, $newHeight - 1, $black, $font, $bottomText);

                // Step 5: Save image
                imagepng($canvas, $imgPath);
                imagedestroy($barcode);
                imagedestroy($canvas);
            }
        }

        // 2️⃣ Create ZIP archive
        $zip = new ZipArchive();
        if ($zip->open($zipFilePath, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true) {
            $files = File::allFiles($tempFolder);
            foreach ($files as $file) {
                $zip->addFile($file->getRealPath(), $file->getFilename());
            }
            $zip->close();
        } else {
            return response()->json(['error' => 'Failed to create ZIP file'], 500);
        }

        // 3️⃣ Clean up the temporary barcode PNGs
        File::deleteDirectory($tempFolder);

        // 4️⃣ Return response (optional: download)
        // You can either return the path or trigger download
        return response()->download($zipFilePath)->deleteFileAfterSend(true);
    }

    // API
    public function apiGetList()
    {
        // Current year first, ascending by supplier no within each year -
        // ordering only (not filtering), so older years stay reachable via
        // the table's own YearFilterButtons. Mirrors the ordering already
        // used for the frontsite vendor list (OutSupplierProductTransactionController::apiGetList).
        return Supplier::orderBy('year', 'desc')->orderBy('no', 'asc')->get();
    }

    public function apiAvailableNumbers(Request $request)
    {
        $year = (int) $request->query('year', now()->year);
        $maxNo = Supplier::maxNoForYear($year);

        $allNumbers = range(1, $maxNo);

        // Get all supplier numbers already used for the requested year
        $usedNumbers = Supplier::where('year', $year)->pluck('no')->toArray();

        // Available = all - used
        $available = array_values(array_diff($allNumbers, $usedNumbers));

        return response()->json([
            'year' => $year,
            'max_no' => $maxNo,
            'numbers' => $available,
        ]);
    }
}
