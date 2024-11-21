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
        // dd($validated);

        try {
            try {
                // iterate through each items in cart
                foreach ($validated['data']['items'] as $item) {
                    // dd($item);
                    try {
                        InSupplierProductTransaction::create([
                            'supply_date' => Carbon::today(),
                            'supplier_id' => $item['supplier']['id'],
                            'product_id' => $item['id'],
                            'supply_quantity' => $item['quantity'],
                            'base_price' => $item['selling_price'],
                            'total_amount' => $item['quantity'] * $item['selling_price'],
                        ]);
                        Product::where('id', $item['id'])->first()->update([
                            'initial_quantity' => $item['quantity'],
                            'stock_quantity' => $item['quantity'],
                        ]);
                    } catch (\Throwable $e) {
                        Log::error($e->getMessage());
                    }
                }
            } catch (\Throwable $e) {
                Log::error($e->getMessage());
            }

            // get current selling transaction id after created
            return response()->json([
                'message' => 'Success to create transaction.',
            ], 200);
        } catch (\Throwable $e) {
            // send error message to log
            Log::error($e->getMessage());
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
