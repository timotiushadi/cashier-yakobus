<?php

namespace App\Jobs;

use App\Models\Product;
use App\Models\ProductSellingTransaction;
use App\Models\SellingPayment;
use App\Models\SellingTransaction;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProductSellingTransactionJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $request;
    protected $id;
    /**
     * Create a new job instance.
     */
    public function __construct($request, $id)
    {
        $this->request = $request;
        $this->id = $id;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $validated = $this->request;
        $start = microtime(true);

        try {
            // Step 1: Create selling session
            $sellingTransaction = SellingTransaction::create([
                'created_by' => $this->id,
                'session_id' => $validated['data']['session_id'],
            ]);

            Log::info("Selling transaction created with ID {$sellingTransaction->id}.");

            // Step 2: Process each item in the cart
            foreach ($validated['data']['items'] as $item) {
                try {
                    // Create product selling transaction
                    ProductSellingTransaction::create([
                        'product_id' => $item['id'],
                        'selling_transaction_id' => $sellingTransaction->id,
                        'quantity' => $item['quantity'],
                    ]);

                    // Decrement product stock
                    Product::where('id', $item['id'])->first()->decrement('stock_quantity', $item['quantity']);

                    Log::info("Processed item with product ID {$item['id']}: quantity {$item['quantity']} decremented.");
                } catch (\Throwable $e) {
                    Log::error("Error processing product ID {$item['id']}: {$e->getMessage()}");
                }
            }

            // Step 3: Create payment data
            SellingPayment::create([
                'selling_transaction_id' => $sellingTransaction->id,
                'amount' => $validated['data']['total_payment'],
                'payment_method' => $validated['data']['payment_method'],
                'amount_received' => $validated['data']['amount_received'],
                'refund' => $validated['data']['refund'],
            ]);

            Log::info("Payment data created for transaction ID {$sellingTransaction->id}.");

            // Log execution time
            $executionTime = microtime(true) - $start;
            Log::info("Transaction completed successfully in {$executionTime} seconds.");
        } catch (\Throwable $e) {
            Log::error("Error occurred during transaction processing: {$e->getMessage()}");
        }
    }
}
