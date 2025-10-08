<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Inertia\Inertia;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\InSupplierProductTransaction;
use App\Http\Requests\InSupplierProductTransactionCreateRequest;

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
            foreach ($validated['data']['items'] as $item) {
                // dd($item);
                try {
                    // Fetch the product to update stock and initial quantity
                    $product = Product::where('id', $item['id'])->first();

                    if ($product) {
                        // Check if there is already a transaction for this product today
                        $existingTransaction = InSupplierProductTransaction::where('product_id', $item['id'])
                            ->whereDate('supply_date', Carbon::today())
                            ->where('supplier_id', $item['supplier']['id'])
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
                                'is_selling' => true
                            ]);
                        } else {
                            // If no transaction exists, create a new one
                            InSupplierProductTransaction::create([
                                'supply_date' => Carbon::today(),
                                'supplier_id' => $item['supplier']['id'],
                                'product_id' => $item['id'],
                                'supply_quantity' => $item['quantity'],
                                'base_price' => $item['selling_price'],
                                'total_amount' => $item['quantity'] * $item['selling_price'],
                            ]);

                            // Update product quantities
                            $product->update([
                                'initial_quantity' => $product->initial_quantity + $item['quantity'],
                                'stock_quantity' => $product->stock_quantity + $item['quantity'],
                                'is_selling' => true
                            ]);
                        }
                    }
                    Log::info("Item ID {$item['id']} processed successfully.");
                } catch (\Throwable $e) {
                    Log::error("Error processing item ID {$item['id']}: {$e->getMessage()}");
                }
            }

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
            // Fetch the transaction to be reverted
            $transaction = InSupplierProductTransaction::find($id);

            if (!$transaction) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Transaction not found.',
                ], 404);
            }

            // Fetch the associated product
            $product = Product::find($transaction->product_id);

            if (!$product) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Associated product not found.',
                ], 404);
            }

            // Revert the product quantities
            $product->update([
                'initial_quantity' => max(0, $product->initial_quantity - $transaction->supply_quantity),
                'stock_quantity' => max(0, $product->stock_quantity - $transaction->supply_quantity),
                'is_selling' => false
            ]);

            $transaction->delete();
            Log::info("Transaction {$id} reverted successfully.");

            return response()->json([
                'status' => 'success',
                'message' => 'Transaction successfully reverted.',
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Revert Transaction Error: {$e->getMessage()}");
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to revert transaction.',
            ], 500);
        }
    }


    public function delete(InSupplierProductTransaction $id)
    {
        $id->forceDelete();
        Log::alert("Transaction {$id->id} deleted successfully.");
        return redirect()->back();
    }

    public function print()
    {
        $transactions = InSupplierProductTransaction::whereDate('created_at', Carbon::today())->with(['product:id,name', 'supplier:id,name'])->orderBy('supplier_id', 'asc')->get();
        // dd($transactions);

        return Inertia::render('Backsite/Operational/Report/InSupplierProduct/Print', [
            'transactions' => $transactions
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
