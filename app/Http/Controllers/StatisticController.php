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
            $cacheKey = 'total_selling_last_6_months';

            $totalSelling = Cache::remember($cacheKey, 60, function () {
                return SellingPayment::selectRaw("MONTHNAME(created_at) as month, SUM(amount) as total, MIN(created_at) as min_created")
                    ->where('created_at', '>=', Carbon::now()->subMonths(6))
                    ->groupBy('month')
                    ->orderByRaw("MIN(created_at) ASC")
                    ->get()
                    ->map(function ($item) {
                        return [
                            'month' => $item->month,
                            'total' => (int) $item->total
                        ];
                    });
            });

            $message = null;
            if ($totalSelling->isEmpty() || $totalSelling->sum('total') === 0) {
                $message = 'No transactions or data created in the last few months.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => $totalSelling,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching total selling transactions for the last 6 months: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the total selling transactions. Please try again later.',
            ], 500);
        }
    }

    public function apiStatisticGetTotalPaymentMethodLastSell()
    {
        try {
            $cacheKey = 'total_payment_method_last_sell';

            $totalPaymentMethod = Cache::remember($cacheKey, 60, function () {
                return SellingPayment::selectRaw("MONTHNAME(created_at) as month, payment_method, COUNT(*) as count, MIN(created_at) as min_created")
                    ->where('created_at', '>=', Carbon::now()->subMonths(6))
                    ->groupBy('month', 'payment_method')
                    ->orderByRaw("MIN(created_at) ASC")
                    ->get()
                    ->groupBy('month');
            });

            // Format the data to remove the "month" key level on each item
            $formattedData = [];
            foreach ($totalPaymentMethod as $month => $methods) {
                $formattedData[$month] = $methods->map(function ($item) {
                    return [
                        'payment_method' => $item->payment_method,
                        'count'          => (int) $item->count,
                    ];
                })->values();
            }

            // Failsafe message
            $isEmpty = empty($formattedData) || collect($formattedData)->flatten(1)->sum('count') === 0;
            $message = $isEmpty ? 'No transactions or data created in the last few months.' : null;

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => $formattedData,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching total payment method transactions: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the total payment method transactions. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTotalTransaction()
    {
        try {
            $thisMonthCacheKey = 'total_transaction_this_month';
            $lastMonthCacheKey = 'total_transaction_last_month';

            // Last month
            $lastMonthTotalTransaction = Cache::remember($lastMonthCacheKey, 60, function () {
                return (int) SellingPayment::where('created_at', '>=', Carbon::now()->subMonths(1)->startOfMonth())
                    ->where('created_at', '<', Carbon::now()->startOfMonth())
                    ->count();
            });

            // This month
            $thisMonthTotalTransaction = Cache::remember($thisMonthCacheKey, 60, function () {
                return (int) SellingPayment::where('created_at', '>=', Carbon::now()->startOfMonth())
                    ->count();
            });

            $message = null;
            if ($thisMonthTotalTransaction === 0 && $lastMonthTotalTransaction === 0) {
                $message = 'No transactions or data created in the last few months.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => [
                    'this_month' => $thisMonthTotalTransaction,
                    'last_month' => $lastMonthTotalTransaction,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching total transaction for the last 6 months: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the total transaction. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTotalProduct()
    {
        try {
            $totalProductCacheKey = 'total_product';
            $newProductCacheKey   = 'new_product';

            $totalProduct = Cache::remember($totalProductCacheKey, 60, function () {
                return (int) Product::count();
            });

            $newProduct = Cache::remember($newProductCacheKey, 60, function () {
                return (int) Product::where('created_at', '>=', Carbon::now()->startOfMonth())->count();
            });

            $message = null;
            if ($totalProduct === 0 && $newProduct === 0) {
                $message = 'No products or data created in the last few months.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => [
                    'total_product' => $totalProduct,
                    'new_product'   => $newProduct,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching total product: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the total product. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTotalSupplier()
    {
        try {
            $totalSupplierCacheKey = 'total_supplier';
            $newSupplierCacheKey   = 'new_supplier';

            $totalSupplier = Cache::remember($totalSupplierCacheKey, 60, function () {
                return (int) Supplier::count();
            });

            $newSupplier = Cache::remember($newSupplierCacheKey, 60, function () {
                return (int) Supplier::where('created_at', '>=', Carbon::now()->startOfMonth())->count();
            });

            $message = null;
            if ($totalSupplier === 0 && $newSupplier === 0) {
                $message = 'No suppliers or data created in the last few months.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => [
                    'total_supplier' => $totalSupplier,
                    'new_supplier'   => $newSupplier,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching total supplier: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the total supplier. Please try again later.',
            ], 500);
        }
    }

    public function apiGetLastestSales()
    {
        try {
            $todaySalesCacheKey  = 'today_sales';
            $latestSalesCacheKey = 'latest_sales';

            $todaySales = Cache::remember($todaySalesCacheKey, 60, function () {
                return (int) SellingTransaction::whereDate('created_at', Carbon::today())->count();
            });

            $latestSales = Cache::remember($latestSalesCacheKey, 60, function () {
                return SellingTransaction::whereDate('created_at', Carbon::today())->with([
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
                        $transaction->formatted_time = Carbon::parse($transaction->created_at)->format('H:i');
                        return $transaction;
                    });
            });

            $message = null;
            if ((int)$todaySales === 0 && ($latestSales->isEmpty() || $latestSales->count() === 0)) {
                $message = 'No transactions or data created in the last few months.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => [
                    'today_sales' => $todaySales,
                    'latest_sales' => $latestSales,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching latest sales data: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the latest sales data. Please try again later.',
            ], 500);
        }
    }
}
