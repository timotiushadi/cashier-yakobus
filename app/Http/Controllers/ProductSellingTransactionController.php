<?php

namespace App\Http\Controllers;

use App\Exceptions\InsufficientStockException;
use App\Http\Requests\ProductSellingTransactionCreateRequest;
use App\Models\Product;
use App\Models\ProductSellingTransaction;
use App\Models\SellingPayment;
use App\Models\SellingSession;
use App\Models\SellingTransaction;
use App\Models\SupplierLock;
use App\Support\PaymentMethodConfig;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class ProductSellingTransactionController extends Controller
{
    public function index(SellingSession $session_id)
    {
        // dd($session_id->toJson(JSON_PRETTY_PRINT));
        $session = SellingSession::all();

        return Inertia::render('Frontsite/Operational/Transaction/ProductSelling/Session/Index', [
            'session' => $session,
            'session_id' => $session_id,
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
            // computedTotal is derived from the product's authoritative
            // selling_price, never from client-supplied price/total fields,
            // so a tampered or stale payload can't under- or over-charge.
            $computedTotal = 0;

            // Sort by product ID before locking so concurrent checkouts
            // always acquire row locks in the same order, preventing the
            // circular-wait deadlock that unsorted client-supplied cart
            // order can otherwise cause (issue #24).
            $items = collect($validated['data']['items'])->sortBy('id')->values()->all();

            foreach ($items as $item) {
                try {
                    // Lock product for update to prevent race conditions
                    $product = Product::where('id', $item['id'])->lockForUpdate()->first();

                    if (! $product) {
                        // Client-fixable failure (issue #34) - caught separately
                        // below so the cashier gets the real reason instead of
                        // a generic 500.
                        throw new InsufficientStockException("Product ID {$item['id']} not found.");
                    }

                    // Vendor lock check (issue #87). If the vendor is being
                    // counted or has already submitted this cycle, the product
                    // is off-limits: selling it mid-count corrupts the hand
                    // count, and selling it post-submit means selling goods
                    // that have physically left the display case.
                    $lock = SupplierLock::findActive((int) $product->supplier_id);
                    if ($lock) {
                        $supplier = $product->supplier;
                        $verb = $lock->status === SupplierLock::STATUS_SUBMITTED
                            ? 'sudah selesai dihitung dan disubmit'
                            : 'sedang dihitung';
                        $no = $supplier?->no ?? $product->supplier_id;
                        $name = $supplier?->name ?? '-';

                        throw new InsufficientStockException(
                            "Produk tidak bisa dijual: Vendor {$no} ({$name}) {$verb}. Hubungi petugas pengembalian."
                        );
                    }

                    if ($product->stock_quantity < $item['quantity']) {
                        throw new InsufficientStockException("Insufficient stock for product ID {$item['id']}. Stock available: {$product->stock_quantity}");
                    }

                    // Create product selling transaction, snapshotting the
                    // current price so historical revenue stays accurate
                    // even after the product's price changes later.
                    ProductSellingTransaction::create([
                        'product_id' => $item['id'],
                        'selling_transaction_id' => $sellingTransaction->id,
                        'quantity' => $item['quantity'],
                        'price' => $product->selling_price,
                    ]);

                    $computedTotal += $product->selling_price * $item['quantity'];

                    // Decrement product stock
                    $product->decrement('stock_quantity', $item['quantity']);
                    Log::info("Processed item with product ID {$item['id']}: quantity {$item['quantity']} decremented.");
                } catch (\Throwable $e) {
                    Log::error("Error processing product ID {$item['id']}: {$e->getMessage()}");
                    throw $e; // Exit further processing
                }
            }

            // Step 2.5: Derive the actual amount received/refund from the
            // server-computed total instead of trusting the client's values.
            $paymentMethod = $validated['data']['payment_method'];
            $amountReceived = $validated['data']['amount_received'];

            // The column is an enum of NAMES, so store the name (issue #98).
            // Writing the numeric dropdown ID worked only because MySQL
            // reads an integer in an enum column as a positional index and
            // the two lists happened to line up. Resolve here, and refuse
            // anything the JSON doesn't define rather than letting the
            // database guess.
            $paymentMethodName = PaymentMethodConfig::enumValueForId((int) $paymentMethod);

            if ($paymentMethodName === null) {
                DB::rollBack();

                $message = 'Metode pembayaran tidak dikenal.';

                // Same {message, errors} shape as the other 422s here so
                // the frontend's single handler picks it up (issue #31).
                return response()->json([
                    'message' => $message,
                    'errors' => [
                        'data.payment_method' => [$message],
                    ],
                ], 422);
            }

            // No DB-backed PaymentMethod table exists (payment methods are
            // static JSON shared with the frontend dropdown) - resolve
            // "Cash" by name instead of hardcoding the ID that only
            // happens to match today's data (issue #68).
            if ($paymentMethod == PaymentMethodConfig::cashId()) {
                // Cash: the cashier's physical amount received is the one
                // input we can't derive, but it must cover the real total.
                if ($amountReceived < $computedTotal) {
                    DB::rollBack();

                    // Same shape as a standard Laravel validation failure
                    // (message + errors map) so the frontend's single 422
                    // handler works for both this and FormRequest failures
                    // (issue #31) - a bare {message, status} shape here
                    // used to crash ConfirmButton's error handling.
                    $message = "Amount received ({$amountReceived}) is less than the total payment ({$computedTotal}).";

                    return response()->json([
                        'message' => $message,
                        'errors' => [
                            'data.amount_received' => [$message],
                        ],
                    ], 422);
                }

                $refund = $amountReceived - $computedTotal;
            } else {
                // Non-cash methods are always paid exactly, no refund.
                $amountReceived = $computedTotal;
                $refund = 0;
            }

            // Step 3: Create payment data
            try {
                SellingPayment::create([
                    'selling_transaction_id' => $sellingTransaction->id,
                    'amount' => $computedTotal,
                    'payment_method' => $paymentMethodName,
                    'amount_received' => $amountReceived,
                    'refund' => $refund,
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
                'product_selling_transaction:product_id,selling_transaction_id,quantity,price',
                'product:id,name,selling_price',
                'selling_session:id,name',
                'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund',
            ]);
        } catch (InsufficientStockException $e) {
            // Client-fixable failure (stock ran out / product no longer
            // exists) - respond 422 with the real reason instead of letting
            // it fall into the generic 500 below (issue #34). Same
            // {message, errors} shape as the fix for #31, so the frontend's
            // existing 422 handler in ConfirmButton.tsx picks it up without
            // any frontend change.
            if (DB::transactionLevel() > 0) {
                DB::rollBack();
            }

            Log::warning("Checkout rejected: {$e->getMessage()}");

            return response()->json([
                'message' => $e->getMessage(),
                'errors' => [
                    'data.items' => [$e->getMessage()],
                ],
            ], 422);
        } catch (\Throwable $e) {
            // Guard against "no active transaction" if this throws after
            // DB::commit() already ran (e.g. while building the response).
            if (DB::transactionLevel() > 0) {
                DB::rollBack();
            }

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
            'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund',
        ]);

        return Inertia::render('Backsite/Operational/Report/ProductSelling/Print', [
            'transaction' => $id,
        ]);
    }

    // API
    public function apiGetHistoryByUserID(Request $request)
    {
        // IDOR fix (issue #62): `user_id` came straight from the client, so
        // any cashier could tamper with the request and read another
        // cashier's sales history. Force the filter to the authenticated
        // user unless they hold the Super Admin role.
        $isAdmin = auth()->user()->role->contains('title', 'Super Admin');
        $userId = $isAdmin ? $request->user_id : auth()->id();

        $data = $this->measureExecutionTime(function () use ($request, $userId) {
            return
                SellingTransaction::select('id', 'session_id', 'created_by', 'created_at')
                    ->where('session_id', $request->session_id)
                    ->where('created_by', $userId)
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

    public function measureExecutionTime(callable $callback)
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
