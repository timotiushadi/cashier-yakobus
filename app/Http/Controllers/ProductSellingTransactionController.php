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
use App\Jobs\ProductSellingTransactionJob;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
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
        $start = microtime(true);

        try {
            // Start a database transaction
            DB::beginTransaction();

            // Step 1: Create selling session
            try {
                $sellingTransaction = SellingTransaction::create([
                    'created_by' => auth()->user()->id,
                    'session_id' => $validated['data']['session_id'],
                ]);

                Log::info("Selling transaction created with ID {$sellingTransaction->id}.");
            } catch (\Throwable $e) {
                Log::error("Failed to create selling transaction: {$e->getMessage()}");
                throw $e; // Exit further processing
            }

            // Step 2: Process each item in the cart
            foreach ($validated['data']['items'] as $item) {
                try {
                    // Lock product for update to prevent race conditions
                    $product = Product::where('id', $item['id'])->lockForUpdate()->first();

                    if (!$product) {
                        throw new \Exception("Product ID {$item['id']} not found.");
                    }

                    if ($product->stock_quantity < $item['quantity']) {
                        throw new \Exception("Insufficient stock for product ID {$item['id']}. Stock available: {$product->stock_quantity}");
                    }

                    // Create product selling transaction
                    ProductSellingTransaction::create([
                        'product_id' => $item['id'],
                        'selling_transaction_id' => $sellingTransaction->id,
                        'quantity' => $item['quantity'],
                    ]);

                    // Decrement product stock
                    $product->decrement('stock_quantity', $item['quantity']);
                    Log::info("Processed item with product ID {$item['id']}: quantity {$item['quantity']} decremented.");

                    // Step 2.1: Update cache to reflect real-time stock changes
                    $cacheKey = "stock_{$product->barcode}";
                    $cachedStock = Cache::get($cacheKey);

                    if ($cachedStock !== null) {
                        Cache::decrement($cacheKey, $item['quantity']);
                    } else {
                        Cache::put($cacheKey, $product->stock_quantity, 10); // Refresh stock cache
                    }
                } catch (\Throwable $e) {
                    Log::error("Error processing product ID {$item['id']}: {$e->getMessage()}");
                    throw $e; // Exit further processing
                }
            }

            // Step 3: Create payment data
            try {
                SellingPayment::create([
                    'selling_transaction_id' => $sellingTransaction->id,
                    'amount' => $validated['data']['total_payment'],
                    'payment_method' => $validated['data']['payment_method'],
                    'amount_received' => $validated['data']['amount_received'],
                    'refund' => $validated['data']['refund'],
                ]);

                Log::info("Payment data created for transaction ID {$sellingTransaction->id}.");
            } catch (\Throwable $e) {
                Log::error("Failed to create payment data for transaction ID {$sellingTransaction->id}: {$e->getMessage()}");
                throw $e; // Exit further processing
            }

            // Commit the transaction
            DB::commit();

            // Log execution time
            $executionTime = microtime(true) - $start;
            Log::info("Transaction completed successfully in {$executionTime} seconds.");

            // Step 4: Return response
            return SellingTransaction::find($sellingTransaction->id)->load([
                'user:id,name',
                'product_selling_transaction:product_id,selling_transaction_id,quantity',
                'product:id,name,selling_price',
                'selling_session:id,name',
                'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund',
            ]);
        } catch (\Throwable $e) {
            Log::error("Error occurred during transaction processing: {$e->getMessage()}");

            return response()->json([
                'message' => 'An error occurred while processing the transaction.',
                'status' => 'error',
            ], 500);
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

        return Inertia::render('Backsite/Operational/Report/ProductSelling/Print', [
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
