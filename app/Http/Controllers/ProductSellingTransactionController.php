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
use Exception;
use Throwable;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\Log;

class ProductSellingTransactionController extends Controller
{
    public function index(SellingSession $session_id)
    {
        // dd($session_id->toJson(JSON_PRETTY_PRINT));
        $session = SellingSession::all();

        return Inertia::render('Frontsite/Operational/Transaction/ProductSelling/Session/Index', [
            'session' => $session,
            'session_id' => $session_id
        ]);
    }

    public function store(ProductSellingTransactionCreateRequest $request)
    {
        $validated = $request->validated();
        // dd($validated);

        try {
            $start = microtime(true);
            // create selling session
            SellingTransaction::create([
                'created_by' => auth()->user()->id,
                'session_id' => $validated['data']['session_id'],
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
            $time = microtime(true) - $start;
            // dd($time);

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
            Log::error($e->getMessage());
        }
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
        $data = $this->measureExecutionTime(function () use ($request) {
            return
                SellingTransaction::select('id', 'session_id', 'created_by', 'created_at')
                ->where('session_id', $request->session_id)
                ->where('created_by', $request->user_id)
                ->whereDate('created_at', Carbon::today())
                ->with([
                    'product_selling_transaction' => function ($query) {
                        $query->select('product_selling_transaction.id', 'product_id', 'selling_transaction_id', 'quantity');
                    },
                    'product' => function ($query) {
                        $query->select('product.id', 'name');
                    },
                    'selling_session' => function ($query) {
                        $query->select('selling_session.id', 'name');
                    },
                    'selling_payment' => function ($query) {
                        $query->select('selling_payment.id', 'selling_transaction_id', 'amount', 'payment_method', 'amount_received', 'refund');
                    },
                ])
                ->orderBy('created_at', 'desc')
                ->get();
        });

        return response()->json([
            'transactions' => $data['result'],
            'time' => $data['execution_time'],
        ]); // Return as JSON
    }

    function measureExecutionTime(callable $callback)
    {
        $start = microtime(true);
        $result = $callback(); // Execute the passed function
        $executionTime = microtime(true) - $start;

        return [
            'result' => $result, // Return the query result or output of the callback
            'execution_time' => $executionTime, // Return the execution time
        ];
    }
}
