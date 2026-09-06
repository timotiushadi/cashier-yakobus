<?php

namespace App\Http\Controllers;

use App\Http\Requests\InSupplierProductTransactionCreateRequest;
use App\Models\InSupplierProductTransaction;
use App\Models\Product;
use App\Models\Supplier;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class InSupplierProductTransactionController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/Operational/Report/InSupplierProduct/Index');
    }

    public function input()
    {
        return Inertia::render('Frontsite/Operational/Transaction/InSupplierProduct/Index');
    }

    public function update(InSupplierProductTransactionCreateRequest $request)
    {
        $validated = $request->validated();

        try {
            DB::transaction(function () use ($validated) {
                foreach ($validated['data']['items'] as $item) {
                    // Fetch the product to update stock and initial quantity (with lock)
                    $product = Product::where('id', $item['id'])->lockForUpdate()->first();

                    if ($product) {
                        // Ownership source of truth is the product row itself, not the
                        // client-supplied `item.supplier.id` (issue #52) - a hand-crafted
                        // API payload could otherwise record stock-in against a supplier
                        // that doesn't actually own this product.
                        $supplierId = $product->supplier_id;

                        // Check if there is already a transaction for this product today (with lock)
                        $existingTransaction = InSupplierProductTransaction::where('product_id', $item['id'])
                            ->whereDate('supply_date', Carbon::today())
                            ->where('supplier_id', $supplierId)
                            ->lockForUpdate()
                            ->first();

                        if ($existingTransaction) {
                            // Update the existing transaction
                            $existingTransaction->update([
                                'supply_quantity' => $existingTransaction->supply_quantity + $item['quantity'],
                                'total_amount' => $existingTransaction->total_amount + ($item['quantity'] * $item['selling_price']),
                            ]);

                            // Update product quantities
                            $product->update([
                                'initial_quantity' => $product->initial_quantity + $item['quantity'],
                                'stock_quantity' => $product->stock_quantity + $item['quantity'],
                                'is_selling' => true,
                            ]);
                        } else {
                            // If no transaction exists, create a new one
                            InSupplierProductTransaction::create([
                                'supply_date' => Carbon::today(),
                                'supplier_id' => $supplierId,
                                'product_id' => $item['id'],
                                'supply_quantity' => $item['quantity'],
                                'base_price' => $item['selling_price'],
                                'total_amount' => $item['quantity'] * $item['selling_price'],
                            ]);

                            // Update product quantities
                            $product->update([
                                'initial_quantity' => $product->initial_quantity + $item['quantity'],
                                'stock_quantity' => $product->stock_quantity + $item['quantity'],
                                'is_selling' => true,
                            ]);
                        }

                        // Bust the scan-lookup cache (ProductController::apiGetItem
                        // caches this row for 10 min keyed by barcode) so a barcode
                        // scanned - and cached as not-selling/out-of-stock - just
                        // before this morning's stock-in doesn't keep blocking a
                        // sale for up to 10 minutes after is_selling flips true.
                        Cache::forget("product_{$product->barcode}");
                    }
                    Log::info("Item ID {$item['id']} processed successfully.");
                }
            });

            return response()->json([
                'status' => 'success',
                'message' => 'Success to create transaction.',
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Transaction Update Error: {$e->getMessage()}");

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to create transaction.',
            ], 500);
        }
    }

    public function revert($id)
    {
        try {
            DB::transaction(function () use ($id) {
                // Fetch the transaction to be reverted
                $transaction = InSupplierProductTransaction::lockForUpdate()->find($id);

                if (! $transaction) {
                    throw new \Exception('Transaction not found.', 404);
                }

                // Fetch the associated product
                $product = Product::lockForUpdate()->find($transaction->product_id);

                if (! $product) {
                    throw new \Exception('Associated product not found.', 404);
                }

                $newInitialQty = max(0, $product->initial_quantity - $transaction->supply_quantity);
                $newStockQty = max(0, $product->stock_quantity - $transaction->supply_quantity);

                // Revert the product quantities
                $product->update([
                    'initial_quantity' => $newInitialQty,
                    'stock_quantity' => $newStockQty,
                    'is_selling' => $newStockQty > 0,
                ]);

                // Same cache-bust as update() above - a revert can also flip
                // is_selling (back to false when stock drops to 0).
                Cache::forget("product_{$product->barcode}");

                $transaction->delete();
            });

            Log::info("Transaction {$id} reverted successfully.");

            return response()->json([
                'status' => 'success',
                'message' => 'Transaction successfully reverted.',
            ], 200);
        } catch (\Exception $e) {
            if ($e->getCode() == 404) {
                return response()->json([
                    'status' => 'error',
                    'message' => $e->getMessage(),
                ], 404);
            }
            Log::error("Revert Transaction Error: {$e->getMessage()}");

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to revert transaction.',
            ], 500);
        } catch (\Throwable $e) {
            Log::error("Revert Transaction Error: {$e->getMessage()}");

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to revert transaction.',
            ], 500);
        }
    }

    // delete() was removed (issue #66): forceDelete()'d the transaction
    // record without ever touching the product's stock/initial_quantity,
    // silently leaving stock that this stock-in transaction had added
    // stranded on the product forever. revert() above is the only
    // supported way to undo a stock-in - it correctly reverses the
    // quantities before removing the record.

    public function print()
    {
        $transactions = InSupplierProductTransaction::whereDate('created_at', Carbon::today())->with(['product:id,name', 'supplier:id,name'])->orderBy('supplier_id', 'asc')->get();
        // dd($transactions);

        return Inertia::render('Backsite/Operational/Report/InSupplierProduct/Print', [
            'transactions' => $transactions,
        ]);
    }

    /**
     * The deposit note one vendor carries to the count (issue #88).
     *
     * Replaces the hand-written paper from step 4 of the field flow. The
     * petugas still holds paper during the count - counting happens walking
     * the display case, not in front of a screen - so the note deliberately
     * keeps the empty "Sisa" and "Terjual" columns to be filled in by hand.
     * What this guarantees is that the deposited figure on the paper is the
     * same number the system holds, which a manually written note could not.
     *
     * The deposited count is read from `product.initial_quantity`, NOT summed
     * from this week's stock-in rows. A vendor can deposit twice in one cycle
     * (two rows), and `initial_quantity` is the exact field
     * OutSupplierProductTransactionController uses as `deposited` when the
     * money is calculated. Summing supply rows instead would let the paper
     * disagree with the return screen - the very drift this issue exists to
     * eliminate.
     */
    public function printDepositNote($supplier_id)
    {
        $supplier = Supplier::findOrFail($supplier_id);

        // Only what the vendor physically brought: a product sitting at zero
        // is not on the shelf, so it has no line to count.
        $products = Product::where('supplier_id', $supplier->id)
            ->where('initial_quantity', '>', 0)
            ->orderBy('name', 'asc')
            ->get(['id', 'name', 'initial_quantity', 'selling_price']);

        return Inertia::render('Backsite/Operational/Report/InSupplierProduct/DepositNote', [
            'supplier' => $supplier,
            'products' => $products,
            'printed_at' => Carbon::now()->toIso8601String(),
        ]);
    }

    // API
    public function apiGetList()
    {
        return InSupplierProductTransaction::whereDate('created_at', Carbon::today())->with([
            'product:id,name',
            'supplier:id,name',
        ])->orderBy('created_at', 'desc')->get();
    }

    public function apiGetTodayHistory()
    {
        return InSupplierProductTransaction::whereDate('created_at', Carbon::today())->with([
            'product:id,name',
            'supplier:id,name',
        ])->orderBy('created_at', 'desc')->get();
    }
}
