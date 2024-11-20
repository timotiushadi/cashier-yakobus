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
        $product = Product::select('id', 'name', 'selling_price', 'stock_quantity', 'category_id', 'supplier_id')->where('stock_quantity', '>', 'last_quantity')->where('is_selling', true)->with(['product_category:id,name', 'supplier:id,name'])->get();
        $session = SellingSession::all();

        return Inertia::render('Frontsite/Operational/Transaction/ProductSelling/Index', [
            'product' => $product,
            'session' => $session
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
            try {
                foreach ($validated['data']['items'] as $item) {
                    // dd($item);
                    try {
                        ProductSellingTransaction::create([
                            'product_id' => $item['id'],
                            'selling_transaction_id' => SellingTransaction::latest()->first()->id,
                            'quantity' => $item['quantity'],
                        ]);
                        Product::where('id', $item['id'])->first()->decrement('stock_quantity', $item['quantity']);
                    } catch (\Throwable $e) {
                        Log::error($e->getMessage());
                    }
                }
            } catch (\Throwable $e) {
                Log::error($e->getMessage());
            }

            // create payment data
            SellingPayment::create([
                'selling_transaction_id' => SellingTransaction::latest()->first()->id,
                'amount' => $validated['data']['total_payment'],
                'payment_method' => $validated['data']['payment_method'],
                'amount_received' => $validated['data']['amount_received'],
                'refund' => $validated['data']['refund'],
            ]);

            // get current selling transaction id after created
            return SellingTransaction::latest()->first()->load([
                'user:id,name',
                'product_selling_transaction:product_id,selling_transaction_id,quantity',
                'product:id,name,selling_price',
                'selling_session:id,name',
                'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund'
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

    public function print(SellingTransaction $id)
    {
        $id->load([
            'user:id,name',
            'product_selling_transaction:product_id,selling_transaction_id,quantity',
            'product:id,name,selling_price',
            'selling_session:id,name',
            'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund'
        ]);

        return Inertia::render('Backsite/Operational/Transaction/ProductSelling/Print', [
            'transaction' => $id
        ]);
    }

    // API
    public function apiGetHistoryByUserID(Request $request)
    {
        $transactions = SellingTransaction::where('session_id', $request->session_id)
            ->where('created_by', $request->user_id)
            // ->whereDate('created_at', Carbon::today()) // Use whereDate for better precision
            ->with([
                'product_selling_transaction:product_id,selling_transaction_id,quantity',
                'product:id,name',
                'selling_session:id,name',
                'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund'
            ])
            ->get(); // Execute the query to fetch results

        return response()->json($transactions); // Return as JSON
    }
}
