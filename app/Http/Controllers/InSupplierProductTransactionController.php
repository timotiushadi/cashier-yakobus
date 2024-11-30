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
        return Inertia::render('Backsite/Operational/Transaction/InSupplierProduct/Index');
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
                try {
                    // Fetch the product to update stock and initial quantity
                    $product = Product::where('id', $item['id'])->first();

                    if ($product) {
                        // Update stock and initial quantity by incrementing
                        $product->update([
                            'initial_quantity' => $product->initial_quantity + $item['quantity'],
                            'stock_quantity' => $product->stock_quantity + $item['quantity'],
                        ]);
                    }

                    // Log the supply transaction
                    InSupplierProductTransaction::create([
                        'supply_date' => Carbon::today(),
                        'supplier_id' => $item['supplier']['id'],
                        'product_id' => $item['id'],
                        'supply_quantity' => $item['quantity'],
                        'base_price' => $item['selling_price'],
                        'total_amount' => $item['quantity'] * $item['selling_price'],
                    ]);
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


    public function print(InSupplierProductTransaction $id)
    {
        $id->load([
            'product:id,name,selling_price',
            'supplier:id,name',
        ]);

        return Inertia::render('Backsite/Operational/Transaction/InProductSupplier/Print', [
            'transaction' => $id
        ]);
    }

    public function apiGetList()
    {
        // dd(InSupplierProductTransaction::all());
        return InSupplierProductTransaction::with([
            'product:id,name',
            'supplier:id,name',
        ])->get();
    }
}
