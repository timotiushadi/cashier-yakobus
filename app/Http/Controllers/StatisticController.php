<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Carbon\Carbon;
use App\Models\SellingPayment;
use App\Models\SellingTransaction;
use App\Models\Supplier;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class StatisticController extends Controller
{
    public function apiStatisticGetTotalSelling()
    {
        try {
            // Define a cache key
            $cacheKey = 'total_selling_last_6_months';

            // Attempt to retrieve the cached data
            $totalSelling = Cache::remember($cacheKey, 60, function () {
                return SellingPayment::selectRaw("MONTHNAME(created_at) as month, SUM(amount) as total")
                    ->where('created_at', '>=', Carbon::now()->subMonths(6))
                    ->groupBy('month')
                    ->orderByRaw("MIN(created_at) ASC") // Ensures months are sorted correctly
                    ->get()
                    ->map(function ($item) {
                        return [
                            'month' => $item->month,
                            'total' => (int) $item->total
                        ];
                    });
            });

            return response()->json([
                'status' => 'success',
                'data' => $totalSelling,
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error("Error fetching total selling transactions for the last 6 months: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while fetching the total selling transactions. Please try again later.',
            ], 500);
        }
    }

    public function apiStatisticGetTotalPaymentMethodLastSell()
    {
        try {
            // Define a cache key
            $cacheKey = 'total_payment_method_last_sell';

            // Attempt to retrieve the cached data
            $totalPaymentMethod = Cache::remember($cacheKey, 60, function () {
                return SellingPayment::selectRaw("MONTHNAME(created_at) as month, payment_method, COUNT(*) as count")
                    ->where('created_at', '>=', Carbon::now()->subMonths(6))
                    ->groupBy('month', 'payment_method')
                    ->orderByRaw("MIN(created_at) ASC")
                    ->get()
                    ->groupBy('month'); // Group results by month
            });

            // Format the data to remove the "month" key
            $formattedData = [];
            foreach ($totalPaymentMethod as $month => $methods) {
                $formattedData[$month] = $methods->map(function ($item) {
                    return [
                        'payment_method' => $item->payment_method,
                        'count' => $item->count
                    ];
                })->values();
            }

            return response()->json([
                'status' => 'success',
                'data' => $formattedData,
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error("Error fetching total payment method transactions: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while fetching the total payment method transactions. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTotalTransaction()
    {
        try {
            // Define a cache key
            $thisMonthCacheKey = 'total_transaction_this_month';
            $lastMonthCacheKey = 'total_transaction_last_month';

            // Attempt to retrieve the cached data
            $lastMonthTotalTransaction = Cache::remember($thisMonthCacheKey, 60, function () {
                // Fetch the total transaction have been created from first record until last month
                return SellingPayment::selectRaw("COUNT(*) as total")
                    ->where('created_at', '>=', Carbon::now()->subMonths(1)->startOfMonth())
                    ->where('created_at', '<', Carbon::now()->startOfMonth())
                    ->first()
                    ->total;
            });

            // Attempt to retrieve the cached data
            $thisMonthTotalTransaction = Cache::remember($lastMonthCacheKey, 60, function () {
                // Fetch the total transaction have been created only this month
                return SellingPayment::selectRaw("COUNT(*) as total")
                    ->where('created_at', '>=', Carbon::now()->startOfMonth())
                    ->first()
                    ->total;
            });

            // dd($thisMonthTotalTransaction, $lastMonthTotalTransaction);

            return response()->json([
                'status' => 'success',
                'data' => [
                    'this_month' => $thisMonthTotalTransaction,
                    'last_month' => $lastMonthTotalTransaction,
                ],
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error("Error fetching total transaction for the last 6 months: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while fetching the total transaction. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTotalProduct()
    {
        try {
            // Define a cache key
            $totalProductCacheKey = 'total_product';
            $newProductCacheKey = 'new_product';

            // Attempt to retrieve the cached data
            $totalProduct = Cache::remember($totalProductCacheKey, 60, function () {
                // Fetch total product have been created from first record until current month
                return Product::selectRaw("COUNT(*) as total")
                    ->first()
                    ->total;
            });

            // Attempt to retrieve the cached data
            $newProduct = Cache::remember($newProductCacheKey, 60, function () {
                // Fetch total product have been created last month
                return Product::selectRaw("COUNT(*) as total")
                    ->where('created_at', '>=', Carbon::now()->startOfMonth())
                    ->first()
                    ->total;
            });

            return response()->json([
                'status' => 'success',
                'data' => [
                    'total_product' => $totalProduct,
                    'new_product' => $newProduct,
                ],
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error("Error fetching total transaction for the last 6 months: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while fetching the total transaction. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTotalSupplier()
    {
        try {
            // Define a cache key
            $totalSupplierCacheKey = 'total_supplier';
            $newSupplierCacheKey = 'new_supplier';

            // Attempt to retrieve the cached data
            $totalSupplier = Cache::remember($totalSupplierCacheKey, 60, function () {
                // Fetch total product have been created from first record until current month
                return Supplier::selectRaw("COUNT(*) as total")
                    ->first()
                    ->total;
            });

            // Attempt to retrieve the cached data
            $newSupplier = Cache::remember($newSupplierCacheKey, 60, function () {
                // Fetch total product have been created last month
                return Supplier::selectRaw("COUNT(*) as total")
                    ->where('created_at', '>=', Carbon::now()->startOfMonth())
                    ->first()
                    ->total;
            });

            return response()->json([
                'status' => 'success',
                'data' => [
                    'total_supplier' => $totalSupplier,
                    'new_supplier' => $newSupplier,
                ],
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error("Error fetching total transaction for the last 6 months: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while fetching the total transaction. Please try again later.',
            ], 500);
        }
    }

    public function apiGetLastestSales()
    {
        try {
            // Define cache keys
            $todaySalesCacheKey = 'today_sales';
            $latestSalesCacheKey = 'latest_sales';

            // Attempt to retrieve the cached data for today's total sales
            $todaySales = Cache::remember($todaySalesCacheKey, 60, function () {
                return SellingTransaction::whereDate('created_at', Carbon::today())
                    ->count();
            });

            // Attempt to retrieve the cached data for the 6 latest transactions
            $latestSales = Cache::remember($latestSalesCacheKey, 60, function () {
                return SellingTransaction::with([
                    'user:id,name,email',
                    'product_selling_transaction:product_id,selling_transaction_id,quantity',
                    'product:id,name',
                    'selling_session:id,name',
                    'selling_payment:selling_transaction_id,amount,payment_method,amount_received,refund'
                ])
                    ->orderBy('created_at', 'desc')
                    ->take(6)
                    ->get()
                    ->map(function ($transaction) {
                        // Convert created_at to 24-hour format
                        $transaction->formatted_time = Carbon::parse($transaction->created_at)->format('H:i');
                        return $transaction;
                    });;
            });

            return response()->json([
                'status' => 'success',
                'data' => [
                    'today_sales' => $todaySales,
                    'latest_sales' => $latestSales,
                ],
            ], 200);
        } catch (\Throwable $e) {
            // Log the error
            Log::error("Error fetching latest sales data: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'An error occurred while fetching the latest sales data. Please try again later.',
            ], 500);
        }
    }
}
