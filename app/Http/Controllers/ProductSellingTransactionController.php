<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Inertia\Inertia;
use App\Models\Product;
use Illuminate\Http\Request;
use App\Models\SellingPayment;
use App\Models\SellingSession;
use App\Models\SellingTransaction;
use App\Models\ProductSellingTransaction;
use App\Http\Requests\ProductSellingTransactionCreateRequest;
use Illuminate\Support\Facades\Log;

class ProductSellingTransactionController extends Controller
{
    public function index()
    {
        $session = SellingSession::all();
        $product = Product::select('id', 'name', 'selling_price', 'stock_quantity', 'category_id', 'supplier_id', 'description')->with(['product_category:id,name', 'supplier:id,name'])->get();

        return Inertia::render('Frontsite/Operational/Transaction/ProductSelling/Index', [
            'sessions' => $session,
            'product' => $product
        ]);
    }

    public function store(ProductSellingTransactionCreateRequest $request)
    {
        $validated = $request->validated();
        // dd($validated);

        try {
            $session = $this->check_session();
            // create selling session
            SellingTransaction::create([
                'created_by' => auth()->user()->id,
                'session_id' => $session,
            ]);

            // iterate through each items in cart
            foreach ($validated['data']['items'] as $item) {
                ProductSellingTransaction::create([
                    'product_id' => $item['product_id'],
                    'selling_transaction_id' => SellingTransaction::latest()->first()->id,
                    'quantity' => $item['quantity'],
                ]);

                try {
                    Product::where('id', $item['product_id'])->first()->decrement('stock_quantity', $item['quantity']);
                } catch (\Throwable $e) {
                    Log::error($e->getMessage());
                }
            }

            // create payment data
            SellingPayment::create([
                'selling_transaction_id' => SellingTransaction::latest()->first()->id,
                'amount' => $validated['data']['total_payment'],
                'payment_method' => $validated['data']['payment_method'],
                'amount_received' => $validated['data']['amount_received'],
                'refund' => $validated['data']['refund'],
            ]);
        } catch (\Throwable $e) {
            // send error message to log
            \Log::error($e->getMessage());
        }
    }

    function check_session()
    {
        // if now time is between 06.00 - 07.59, return session enum = 1
        if (now()->between(Carbon::createFromTime(6, 0), Carbon::createFromTime(7, 59, 59))) {
            return 1;
        }

        // if now time is between 08.00 - 09.59, return session enum = 2
        if (now()->between(Carbon::createFromTime(8, 0), Carbon::createFromTime(9, 59, 59))) {
            return 2;
        }

        // if now time is between 10.00 - 11.59, return session enum = 3
        if (now()->between(Carbon::createFromTime(10, 0), Carbon::createFromTime(11, 59, 59))) {
            return 3;
        }

        return 4;
    }
}
