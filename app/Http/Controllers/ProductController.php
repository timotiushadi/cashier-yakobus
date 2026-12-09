<?php

namespace App\Http\Controllers;

// Request

use App\Http\Requests\ProductCreateRequest;
use App\Http\Requests\ProductUpdateRequest;
// Model
use App\Models\OutSupplierProductTransaction;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductResetBatch;
// Library
use App\Models\ProductResetLine;
use App\Models\Supplier;
use App\Services\BarcodeGenerator;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Milon\Barcode\DNS1D;
use Milon\Barcode\DNS2D;

class ProductController extends Controller
{
    private const QR_MODULE_PX = 12;

    public function index(): Response
    {
        return Inertia::render('Backsite/MasterData/Product/Index');
    }

    public function create()
    {
        $category = ProductCategory::all();
        $supplier = Supplier::where('year', date('Y'))->get();

        return Inertia::render('Backsite/MasterData/Product/Create', [
            'categories' => $category,
            'suppliers' => $supplier,
        ]);
    }

    public function store(ProductCreateRequest $request)
    {
        try {
            $validated = $request->validated();

            // Log the creation attempt
            Log::info('Creating new product', [
                'user_id' => auth()->id(),
                'supplier_id' => $validated['supplier_id'],
                'data' => $validated,
            ]);

            // Barcode generation locks the supplier/product rows to stay
            // unique under concurrent creates - that lock only holds for as
            // long as this transaction stays open, so it must wrap the
            // insert too, not just the generation call.
            $product = DB::transaction(function () use ($validated) {
                $barcode = $this->generateBarcode($validated['supplier_no'], $validated['year']);

                return Product::create([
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
            });

            // Log success
            Log::info('Product created successfully', [
                'product_id' => $product->id,
                'user_id' => auth()->id(),
                'supplier_id' => $validated['supplier_id'],
                'supplier_no' => $validated['supplier_no'],
            ]);

            return back()->with([
                'success' => 'Product created successfully.',
            ]);
        } catch (\Throwable $e) {
            // Log error details
            Log::error('Failed to create product', [
                'user_id' => auth()->id(),
                'supplier_no' => $validated['supplier_no'],
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->withErrors([
                'error' => 'An error occurred while creating the product. Please try again.',
            ]);
        }
    }

    public function edit(Product $id)
    {
        $product = Product::with(['product_category', 'supplier'])->find($id->id);
        $category = ProductCategory::all();

        return Inertia::render('Backsite/MasterData/Product/Edit', [
            'product' => $product,
            'categories' => $category,
        ]);
    }

    public function update(ProductUpdateRequest $request, Product $id)
    {
        try {
            $validated = $request->validated();

            // Log update attempt
            Log::info('Updating product', [
                'product_id' => $id->id,
                'user_id' => auth()->id(),
                'data' => $validated,
            ]);

            // Update product safely
            DB::transaction(function () use ($id, $validated) {
                // Lock row
                $lockedProduct = Product::where('id', $id->id)->lockForUpdate()->first();
                $lockedProduct->update([
                    'category_id' => $validated['category_id'],
                    'name' => $validated['name'],
                    'selling_price' => $validated['selling_price'],
                    'stock_quantity' => $validated['stock_quantity'],
                    'initial_quantity' => $validated['initial_quantity'],
                    'return_price' => $validated['return_price'],
                    'barcode_quota' => $validated['barcode_quota'],
                    // Falls back to the stored value rather than false, so a
                    // caller that omits the field cannot silently un-mark a
                    // carry-over product and expose it to the weekly reset.
                    'is_carry_over' => $validated['is_carry_over'] ?? $lockedProduct->is_carry_over,
                ]);
            });

            // Log successful update
            Log::info('Product updated successfully', [
                'product_id' => $id->id,
                'user_id' => auth()->id(),
            ]);

            return back()->with([
                'success' => 'Product updated successfully.',
            ]);
        } catch (\Throwable $e) {
            // Log error details
            Log::error('Failed to update product', [
                'product_id' => $id->id,
                'user_id' => auth()->id(),
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->withErrors([
                'error' => 'An error occurred while updating the product. Please try again.',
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
            DB::transaction(function () use ($id) {
                // Use soft delete to preserve historical transaction data (issue #18)
                $id->delete();
            });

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

    public function printBarcodeFixedQuantity(Request $request, Product $id)
    {
        try {
            // Load supplier and category relationships
            $id->load('supplier', 'product_category');

            if ($request->boolean('for_next_period') && $id->next_selling_price !== null) {
                $id->selling_price = $id->next_selling_price;
            }

            $format = in_array($request->input('format'), ['QRCODE', 'C128'], true)
                ? $request->input('format')
                : 'C128';
            $layout = $request->input('layout', $format === 'QRCODE' ? 'qr_square' : 'classic');

            $barcodes = [];

            try {
                // Generate PNG once, since it's identical for every copy
                $barcodeImage = $this->generateBarcodeImage($id->barcode, $format);

                // Populate array with the same image
                for ($i = 1; $i <= $id->barcode_quota; $i++) {
                    $barcodes[] = $barcodeImage;
                }
            } catch (\Throwable $e) {
                Log::error("Error generating barcode for product ID {$id->id}: {$e->getMessage()}");
            }

            // Return barcode as an image
            return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Multi', [
                'product' => $id,
                'barcodes' => $barcodes,
                'format' => $format,
                'layout' => $layout,
            ]);
        } catch (\Throwable $e) {
            Log::error("Error in printBarcodeFixedQuantity for product ID {$id->id}: {$e->getMessage()}");

            // Return a friendly error response
            return back()->withErrors([
                'message' => 'Failed to generate barcodes. Please try again later.',
            ]);
        }
    }

    /**
     * Resolve the barcode PNG for a user-selected format (issue #45 in
     * docs/BUG_REPORT.md). 'C128' renders a linear 1D code via DNS1D for
     * scanners/printers that can't read 2D codes; anything else (default
     * 'QRCODE') renders a QR code via DNS2D. $qrErrorCorrection optionally
     * appends an error-correction level (e.g. 'H') to the QRCODE format
     * string, matching what printSellingProductBarcode already passed.
     */
    private function generateBarcodeImage(string $barcode, string $format, string $qrErrorCorrection = ''): string
    {
        if ($format === 'C128') {
            return (new DNS1D)->getBarcodePNG($barcode, 'C128');
        }

        return (new DNS2D)->getBarcodePNG(
            $barcode,
            $qrErrorCorrection ? "QRCODE,{$qrErrorCorrection}" : 'QRCODE',
            // Pixels per QR module (library default is 3, which looks blurry
            // once scaled up to a 4x4 cm sticker or a 300 dpi PNG export).
            self::QR_MODULE_PX,
            self::QR_MODULE_PX
        );
    }

    public function printMultiBarcode(Request $request, Product $id)
    {
        try {
            // Validate the request input. `format` is optional and defaults
            // to 'QRCODE' - old scanners/printers at some stores can only
            // read linear 1D codes, so 'C128' is offered as the alternative
            // (issue #45 in docs/BUG_REPORT.md).
            $validated = $request->validate([
                'count' => 'required|integer|min:1',
                'format' => 'nullable|string|in:QRCODE,C128',
            ]);

            // Load supplier and category relationships
            $id->load('supplier', 'product_category');

            if ($request->boolean('for_next_period') && $id->next_selling_price !== null) {
                $id->selling_price = $id->next_selling_price;
            }

            $format = $validated['format'] ?? 'QRCODE';
            $layout = $request->input('layout', $format === 'QRCODE' ? 'qr_square' : 'classic');

            $barcodes = [];

            try {
                // Generate PNG once, since it's identical for every copy
                $barcodeImage = $this->generateBarcodeImage($id->barcode, $format);

                // Populate array with the same image
                for ($i = 1; $i <= $validated['count']; $i++) {
                    $barcodes[] = $barcodeImage;
                }
            } catch (\Throwable $e) {
                Log::error("Error generating barcode for product ID {$id->id}: {$e->getMessage()}");
            }

            // Render the barcode view
            return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Multi', [
                'product' => $id,
                'barcodes' => $barcodes,
                'format' => $format,
                'layout' => $layout,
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
                    // Update all products to not for sale safely
                    DB::transaction(function () {
                        // Because this updates all, locking everything could be heavy,
                        // but wrapping in a transaction ensures atomic update.
                        Product::where('is_selling', true)->update(['is_selling' => false]);
                    });

                    Log::info('All products updated to not for sale.');

                    return response()->json([
                        'message' => 'Success: All products are now not for sale.',
                        'status' => 'selling_false',
                    ], 200);
                } catch (\Throwable $e) {
                    Log::error('Error while setting products to not for sale: '.$e->getMessage(), [
                        'trace' => $e->getTraceAsString(),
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
                    // Update all products with stock to for sale safely
                    DB::transaction(function () {
                        Product::where('is_selling', false)
                            // ->where('stock_quantity', '>', 0)
                            ->update(['is_selling' => true]);
                    });

                    Log::info('All products with stock updated to for sale.');

                    return response()->json([
                        'message' => 'Success: All products with stock are now for sale.',
                        'status' => 'selling_true',
                    ], 200);
                } catch (\Throwable $e) {
                    Log::error('Error while setting products to for sale: '.$e->getMessage(), [
                        'trace' => $e->getTraceAsString(),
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
            Log::error('Critical error in sell_all method: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'message' => 'An unexpected error occurred while updating products.',
                'status' => 'error',
            ], 500);
        }
    }

    /**
     * Close the weekly cycle: zero the vendor stock, keep the carry-over
     * stock, and record what was done (issue #86).
     *
     * The old version set every product to 0 unconditionally, which burned
     * the church-owned freezer stock that legitimately sits across weeks, and
     * left no trace beyond a log line. Both are fixed here:
     *
     *   vendor product     -> 0. The vendor takes the goods home the same day
     *                         and deposits again next week, so a remainder
     *                         carried in the system would be a phantom.
     *   carry-over product -> the hand-counted remainder (`real_quantity`)
     *                         from this cycle's return row, not 0.
     *
     * Suppliers who never showed up are reset to 0 like everyone else - their
     * goods are physically still on the shelf, but the house rule is that
     * they deposit again next week, so the count starts from nothing.
     *
     * Every product touched gets a history line, so the numbers can be
     * audited afterwards instead of silently changing once a week.
     */
    /**
     * Check cycle reset status and carry-over product details (issue #116).
     *
     * Used by the frontend modal to determine whether to present the standard
     * return-cycle reset or the fallback guarded manual reset when return
     * transactions have not been recorded in the system.
     */
    /**
     * Resolve the current year's cycle reset state from return rows and reset batches.
     *
     * @return array{source_return_date: ?string, is_already_reset: bool, has_pending_out: bool}
     */
    private function resolveCycleResetState(int $year): array
    {
        $sourceReturnDate = OutSupplierProductTransaction::whereYear('return_date', $year)
            ->max('return_date');

        if ($sourceReturnDate === null) {
            return [
                'source_return_date' => null,
                'is_already_reset' => false,
                'has_pending_out' => false,
            ];
        }

        $lastBatchForDate = ProductResetBatch::whereDate('source_return_date', $sourceReturnDate)
            ->latest('id')
            ->first();

        $latestOutUpdatedAt = OutSupplierProductTransaction::whereDate('return_date', $sourceReturnDate)
            ->max('updated_at');

        // If a return row for this same date was added/updated after the last
        // reset batch was created, treat it as a pending return cycle again.
        $hasNewerOutAfterReset = $lastBatchForDate !== null
            && $latestOutUpdatedAt !== null
            && Carbon::parse($latestOutUpdatedAt)->gt($lastBatchForDate->created_at);

        $isAlreadyReset = $lastBatchForDate !== null && ! $hasNewerOutAfterReset;

        return [
            'source_return_date' => $sourceReturnDate,
            'is_already_reset' => $isAlreadyReset,
            'has_pending_out' => ! $isAlreadyReset,
        ];
    }

    public function getResetStatus()
    {
        $year = now()->year;
        $cycleState = $this->resolveCycleResetState($year);
        $lastBatch = ProductResetBatch::latest('id')->first();

        $carryOverProducts = Product::where('is_carry_over', true)
            ->whereHas('supplier', function ($q) use ($year) {
                $q->where('year', $year);
            })
            ->select('id', 'name', 'stock_quantity', 'initial_quantity')
            ->orderBy('name')
            ->get();

        return response()->json([
            'status' => 'success',
            'has_pending_out' => $cycleState['has_pending_out'],
            'source_return_date' => $cycleState['source_return_date'],
            'is_already_reset' => $cycleState['is_already_reset'],
            'last_reset' => $lastBatch ? [
                'id' => $lastBatch->id,
                'source_return_date' => $lastBatch->source_return_date?->format('Y-m-d'),
                'created_at' => $lastBatch->created_at?->format('Y-m-d H:i:s'),
                'product_count' => $lastBatch->product_count,
            ] : null,
            'carry_over_products' => $carryOverProducts,
        ]);
    }

    public function resetProductQuantities(Request $request)
    {
        $year = now()->year;
        $isForceManual = (bool) $request->input('force_manual', false);

        try {
            // The cycle the hand counts come from: the most recent return
            // date in the active year, not "today". A reset run on Monday
            // morning still has to read Sunday's counts.
            $cycleState = $this->resolveCycleResetState($year);
            $sourceReturnDate = $cycleState['source_return_date'];

            if (! $isForceManual && $cycleState['is_already_reset']) {
                // A second run against the same unchanged cycle would overwrite
                // carry-over stock that has legitimately moved since (the
                // Wednesday freezer restock).
                return response()->json([
                    'status' => 'error',
                    'message' => 'Reset untuk siklus '.$sourceReturnDate.' sudah pernah dijalankan.',
                ], 409);
            }

            $carryOverAdjustments = $request->input('carry_over_adjustments', []);

            $batch = DB::transaction(function () use ($year, $sourceReturnDate, $isForceManual, $carryOverAdjustments, $request) {
                $batch = ProductResetBatch::create([
                    'year' => $year,
                    'source_return_date' => $isForceManual ? null : $sourceReturnDate,
                    'triggered_by' => $request->user()?->id,
                    'product_count' => 0,
                ]);

                // Hand counts for this cycle, keyed by product. Only
                // carry-over products consult it in normal mode.
                $realRemainders = ($isForceManual || $sourceReturnDate === null)
                    ? collect()
                    : OutSupplierProductTransaction::where('return_date', $sourceReturnDate)
                        ->pluck('real_quantity', 'product_id');

                $touched = 0;

                // chunkById, not ->update(): each product needs its own
                // before/after pair written down, and a mass update cannot
                // report what it overwrote.
                Product::whereHas('supplier', function ($q) use ($year) {
                    $q->where('year', $year);
                })->chunkById(200, function ($products) use ($batch, $realRemainders, $isForceManual, $carryOverAdjustments, &$touched) {
                    $lines = [];
                    $now = now();

                    foreach ($products as $product) {
                        if ($isForceManual) {
                            if (! $product->is_carry_over) {
                                $newQuantity = 0;
                                $rule = ProductResetLine::RULE_MANUAL_RESET_ZERO;
                            } else {
                                if (is_array($carryOverAdjustments) && array_key_exists($product->id, $carryOverAdjustments) && is_numeric($carryOverAdjustments[$product->id])) {
                                    $newQuantity = max(0, (int) $carryOverAdjustments[$product->id]);
                                } else {
                                    $newQuantity = max(0, (int) $product->stock_quantity);
                                }
                                $rule = ProductResetLine::RULE_MANUAL_CARRY_OVER;
                            }
                        } else {
                            [$newQuantity, $rule] = $this->resolveResetTarget($product, $realRemainders);
                        }

                        $lines[] = [
                            'batch_id' => $batch->id,
                            'product_id' => $product->id,
                            'product_name' => $product->name,
                            'rule' => $rule,
                            'stock_before' => (int) $product->stock_quantity,
                            'stock_after' => $newQuantity,
                            'initial_before' => (int) $product->initial_quantity,
                            'initial_after' => $newQuantity,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];

                        // initial_quantity follows stock_quantity: next week's
                        // "deposited" baseline for a carry-over product is
                        // what is actually left in the freezer.
                        $product->forceFill([
                            'stock_quantity' => $newQuantity,
                            'initial_quantity' => $newQuantity,
                        ])->save();
                    }

                    ProductResetLine::insert($lines);
                    $touched += count($lines);
                });

                $batch->update(['product_count' => $touched]);

                return $batch;
            });

            Log::info("Product quantities for year {$year} reset.", [
                'batch_id' => $batch->id,
                'is_force_manual' => $isForceManual,
                'source_return_date' => $batch->source_return_date,
                'product_count' => $batch->product_count,
            ]);

            $message = $isForceManual
                ? 'Tutup siklus darurat (manual) selesai: '.$batch->product_count.' produk diproses.'
                : 'Reset selesai: '.$batch->product_count.' produk diproses.';

            return response()->json([
                'status' => 'success',
                'message' => $message,
                'batch_id' => $batch->id,
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Error resetting product quantities: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to reset product quantities.',
            ], 500);
        }
    }

    /**
     * The value one product resets to, and the rule that decided it.
     *
     * @param  \Illuminate\Support\Collection  $realRemainders  product_id => hand count
     * @return array{0: int, 1: string}
     */
    private function resolveResetTarget(Product $product, $realRemainders): array
    {
        if (! $product->is_carry_over) {
            return [0, ProductResetLine::RULE_RESET_ZERO];
        }

        // A carry-over product with no return row has no hand count to keep.
        // Falling back to 0 is the safe direction - carrying the old system
        // number forward would preserve a figure nobody verified - but it is
        // recorded under its own rule so it can be found and corrected.
        if (! $realRemainders->has($product->id)) {
            return [0, ProductResetLine::RULE_CARRY_OVER_NO_COUNT];
        }

        return [
            max((int) $realRemainders->get($product->id), 0),
            ProductResetLine::RULE_CARRY_OVER,
        ];
    }

    public function activateNewPeriod()
    {
        try {
            DB::transaction(function () {
                Product::whereNotNull('next_selling_price')->update([
                    'selling_price' => DB::raw('next_selling_price'),
                    'next_selling_price' => null,
                ]);

                // is_selling is a daily operational flag set by the morning
                // procurement scan (InSupplierProductTransactionController::update),
                // not a period flag - activation only clears the "not yet
                // live" gate so these products become eligible to be scanned
                // in like any other product. It stays false until they
                // actually are.
                Product::where('pending_activation', true)->chunkById(100, function ($products) {
                    Product::whereIn('id', $products->pluck('id'))->update([
                        'pending_activation' => false,
                    ]);
                });
            });

            Log::info('New period activated: pending prices are live, pending products are now scannable.');

            return response()->json([
                'status' => 'success',
                'message' => 'Periode baru berhasil diaktifkan.',
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Error activating new period: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengaktifkan periode baru.',
            ], 500);
        }
    }

    public function printSellingProductBarcode(Request $request)
    {

        $month = $request->month;
        $forNextPeriod = $request->boolean('for_next_period');

        // 'format' is optional and defaults to 'QRCODE' - see printMultiBarcode
        // above for why 'C128' is the only other option (issue #45).
        $format = in_array($request->input('format'), ['QRCODE', 'C128'], true)
            ? $request->input('format')
            : 'QRCODE';

        // Fetch suppliers with their products
        $suppliers = Supplier::with(['product' => function ($query) {
            $query->where('is_selling', true);
        }])->get();

        $barcodes = [];

        foreach ($suppliers as $supplier) {
            foreach ($supplier->product as $product) {
                $price = ($forNextPeriod && $product->next_selling_price !== null)
                    ? $product->next_selling_price
                    : $product->selling_price;

                $barcodeImage = $this->generateBarcodeImage($product->barcode, $format, 'H');

                // Iterate for the total count of `barcode_quota`
                for ($i = 0; $i < $product->barcode_quota; $i++) {
                    $barcodes[$supplier->id][] = [
                        'supplier_name' => $supplier->name,
                        'supplier_no' => $supplier->no,
                        'product' => $product->name,
                        'barcode' => $product->barcode,
                        'barcode_image' => $barcodeImage,
                        'selling_price' => $price,
                        'id' => $product->id,
                    ];
                }
            }
        }

        $layout = $request->input('layout', $format === 'QRCODE' ? 'qr_square' : 'classic');

        return Inertia::render('Backsite/MasterData/Product/Print/Barcode/Selling', [
            'barcodes' => $barcodes,
            'month' => $month,
            'format' => $format,
            'layout' => $layout,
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
        $result = $this->measureExecutionTime(function () use ($barcode) {

            // Read straight from the DB, no cache. This lookup used to be
            // cached for 10 minutes, but is_selling/stock/price can change
            // via several write paths (stock-in, revert, per-product edit,
            // bulk sell_all, period activation) and a missed invalidation
            // meant a barcode could keep failing to scan for up to 10
            // minutes after the DB was already correct (issue: setor pagi
            // bug). The query itself is a cheap indexed lookup, so the
            // cache wasn't buying enough to be worth that correctness risk.
            $product = Product::select(['id', 'name', 'selling_price', 'supplier_id', 'category_id', 'barcode', 'is_selling'])
                ->where('barcode', $barcode)
                // Products pending period activation aren't live yet -
                // block them here too, not just in the UI, so an
                // early-printed sticker can't be scanned into today's
                // procurement before "Aktifkan Periode Baru" runs.
                ->where('pending_activation', false)
                ->with(['supplier:id,no,name', 'product_category:id,name'])
                ->first();

            // Jika produk tidak ditemukan → return NULL (bukan response)
            if (! $product) {
                return null;
            }

            // Stock is read straight from the DB under a row lock instead
            // of the old 10s "stock_{barcode}" cache (issue #64) - that
            // cache let a scan during its TTL window show a stale quantity
            // right after a concurrent checkout/revert changed it, and the
            // read-then-cache-put was itself racy between concurrent scans.
            $stock = DB::transaction(function () use ($barcode) {
                return Product::where('barcode', $barcode)->lockForUpdate()->value('stock_quantity');
            });

            $product->stock_quantity = $stock;

            return $product;
        });

        // Keluar dari closure → baru kita tentukan responsenya
        if (! $result['result']) {
            return response()->json([
                'error' => 'Product not found',
            ], 404);
        }

        return response()->json([
            'transactions' => $result['result'],
            'time' => $result['execution_time'],
        ], 200);
    }

    public function apiFetchProduct()
    {
        return Product::select(['id', 'name', 'selling_price', 'stock_quantity', 'supplier_id', 'category_id'])->where('is_selling', true)->where('stock_quantity', '>', 0)->with(['supplier:id,name', 'product_category:id,name'])->get()->groupBy('product_category.name');
    }

    // Function here
    public function generateBarcode($supplierNo, $supplierYear)
    {
        return (new BarcodeGenerator)->generate($supplierNo, $supplierYear);
    }

    public function measureExecutionTime(callable $callback)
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
