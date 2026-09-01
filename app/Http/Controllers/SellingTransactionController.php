<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\SellingTransaction;
use App\Exports\MonthlyReportExport;
use App\Models\Product;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Maatwebsite\Excel\Facades\Excel;

class SellingTransactionController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/Operational/Report/ProductSelling/Index');
    }

    public function export(Request $request)
    {
        try {
            // Extract month and year from the request
            $month = $request->month;
            $year = $request->year;

            // Log the request details
            Log::info("Export request received for month: {$month}, year: {$year}.");

            // Check if the input month and year are in the future
            $currentYear = Carbon::now()->year;
            $currentMonth = Carbon::now()->month;

            if ($year > $currentYear || ($year == $currentYear && $month > $currentMonth)) {
                Log::warning("Attempted to generate a report for a future period. Month: {$month}, Year: {$year}.");

                return response()->json([
                    'status' => 'error',
                    'message' => 'You cannot generate a report for a future period.',
                ], 400);
            }

            // Attempt to generate and download the report
            return Excel::download(
                new MonthlyReportExport($month, $year),
                'Rekap Hasil Penjualan Bulan ' . $month . ' Tahun ' . $year . '.xlsx'
            );
        } catch (\Throwable $e) {
            // Log the error details
            Log::error("Error exporting report for month: {$month}, year: {$year}. Exception: {$e->getMessage()}");

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while generating the report. Please try again later.',
            ], 500);
        }
    }


    public function revert($transactionId)
    {
        try {
            // Use database transaction to ensure data consistency
            DB::transaction(function () use ($transactionId) {
                // Fetch the specific selling transaction by ID
                $transaction = SellingTransaction::with(['product_selling_transaction', 'selling_payment'])
                    ->findOrFail($transactionId);

                // Revert product stock based on the product_selling_transaction records
                foreach ($transaction->product_selling_transaction as $productTransaction) {
                    // Lock the row for the duration of the transaction to avoid a
                    // lost update if a new sale for the same product commits
                    // concurrently with this revert (issue #56).
                    $product = Product::where('id', $productTransaction->product_id)->lockForUpdate()->first();
                    if (!$product) {
                        Log::warning("Product with ID {$productTransaction->product_id} not found while reverting transaction $transactionId.");
                        continue; // Skip this product and proceed to the next
                    }

                    // Increment the stock back
                    $product->increment('stock_quantity', $productTransaction->quantity);

                    // Delete the product selling transaction record
                    $productTransaction->delete();
                }

                // Delete the selling payment record
                if ($transaction->selling_payment) {
                    $transaction->selling_payment->delete();
                } else {
                    Log::warning("Selling payment not found for transaction $transactionId.");
                }

                // Finally, delete the selling transaction record
                $transaction->delete();

                Log::info("Successfully reverted transaction with ID $transactionId.");
            });

            // Cache::flush() runs only on the file cache store (CACHE_DRIVER=file),
            // separate from session/config/view caches - it does not touch those.
            // The "stock_{barcode}" keys are indexed per-barcode with no registry
            // of which barcodes belong to this transaction, and this store has no
            // tag support, so a full flush is the only way to invalidate the
            // reverted products' stale stock cache (issue #58). Trade-off: other
            // unrelated products' cache gets cleared too.
            Cache::flush();

            return response()->json([
                'status' => 'success',
                'message' => "Transaction $transactionId reverted successfully.",
            ], 200);
        } catch (ModelNotFoundException $e) {
            Log::error("Transaction $transactionId not found: " . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => "Transaction with ID $transactionId does not exist.",
            ], 404);
        } catch (\Throwable $e) {
            Log::error("Error reverting transaction $transactionId: " . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'An unexpected error occurred while reverting the transaction.',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    public function destroy(SellingTransaction $id)
    {
        try {
            // Attempt to delete the transaction
            $transactionId = $id->id;
            $id->forceDelete();

            // Log success
            Log::info("Selling transaction with ID {$transactionId} deleted successfully.");

            return response()->json([
                'status' => 'success',
                'message' => 'Transaction deleted successfully.',
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error("Failed to delete selling transaction with ID {$id->id}: {$e->getMessage()}");

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while deleting the transaction. Please try again later.',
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
    public function apiGetList()
    {
        return SellingTransaction::with([
            'user:id,name',
            'selling_session:id,name',
            'selling_payment:id,selling_transaction_id,amount,payment_method,amount_received,refund',

            'product_selling_transaction' => function ($query) {
                    $query->select('id', 'product_id', 'selling_transaction_id', 'quantity')
                        ->with([
                            'product:id,name,supplier_id',
                            'product.supplier:id,no,year,name'
                        ]);
                }
            ])
            ->orderBy('created_at', 'desc')
            // Unbounded ->get() risked OOM as the table grows (issue #60).
            ->paginate(50);
    }
}
