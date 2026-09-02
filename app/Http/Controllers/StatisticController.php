<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Carbon\Carbon;
use App\Models\ProductSellingTransaction;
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

    public function apiGetTotalSales()
    {
        try {
            $thisMonthCacheKey = 'total_sales_this_month';
            $lastMonthCacheKey = 'total_sales_last_month';

            // Last month
            $lastMonthTotalSales = Cache::remember($lastMonthCacheKey, 60, function () {
                return (int) SellingPayment::where('created_at', '>=', Carbon::now()->subMonths(1)->startOfMonth())
                    ->where('created_at', '<', Carbon::now()->startOfMonth())
                    ->sum('amount');
            });

            // This month
            $thisMonthTotalSales = Cache::remember($thisMonthCacheKey, 60, function () {
                return (int) SellingPayment::where('created_at', '>=', Carbon::now()->startOfMonth())
                    ->sum('amount');
            });

            $message = null;
            if ($thisMonthTotalSales === 0 && $lastMonthTotalSales === 0) {
                $message = 'No sales or data created in the last few months.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => [
                    'this_month' => $thisMonthTotalSales,
                    'last_month' => $lastMonthTotalSales,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching total sales for the last 6 months: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the total sales. Please try again later.',
            ], 500);
        }
    }

    public function apiGetSalesYearOverYear()
    {
        try {
            $currentYear = (int) Carbon::now()->year;
            $lastYear = $currentYear - 1;
            $cacheKey = "sales_yoy_{$currentYear}_{$lastYear}";

            $data = Cache::remember($cacheKey, 60, function () use ($currentYear, $lastYear) {
                $currentYearByMonth = SellingPayment::whereYear('created_at', $currentYear)
                    ->selectRaw('MONTH(created_at) as m, SUM(amount) as total')
                    ->groupBy('m')
                    ->pluck('total', 'm');

                $lastYearByMonth = SellingPayment::whereYear('created_at', $lastYear)
                    ->selectRaw('MONTH(created_at) as m, SUM(amount) as total')
                    ->groupBy('m')
                    ->pluck('total', 'm');

                $months = [];
                for ($m = 1; $m <= 12; $m++) {
                    $months[] = [
                        'month' => Carbon::create()->month($m)->format('M'),
                        'this_year' => (int) ($currentYearByMonth[$m] ?? 0),
                        'last_year' => (int) ($lastYearByMonth[$m] ?? 0),
                    ];
                }

                return $months;
            });

            $message = null;
            if (collect($data)->sum('this_year') === 0 && collect($data)->sum('last_year') === 0) {
                $message = 'No sales data found for this year or last year.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => [
                    'current_year' => $currentYear,
                    'last_year' => $lastYear,
                    'months' => $data,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching year-over-year sales: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching year-over-year sales. Please try again later.',
            ], 500);
        }
    }

    public function apiGetAverageTransactionValue()
    {
        try {
            $thisMonthCacheKey = 'avg_transaction_value_this_month';
            $lastMonthCacheKey = 'avg_transaction_value_last_month';

            $lastMonthAvg = Cache::remember($lastMonthCacheKey, 60, function () {
                return (int) round(SellingPayment::where('created_at', '>=', Carbon::now()->subMonths(1)->startOfMonth())
                    ->where('created_at', '<', Carbon::now()->startOfMonth())
                    ->avg('amount') ?? 0);
            });

            $thisMonthAvg = Cache::remember($thisMonthCacheKey, 60, function () {
                return (int) round(SellingPayment::where('created_at', '>=', Carbon::now()->startOfMonth())
                    ->avg('amount') ?? 0);
            });

            $message = null;
            if ($thisMonthAvg === 0 && $lastMonthAvg === 0) {
                $message = 'No transactions or data created in the last few months.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => [
                    'this_month' => $thisMonthAvg,
                    'last_month' => $lastMonthAvg,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching average transaction value: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the average transaction value. Please try again later.',
            ], 500);
        }
    }

    public function apiGetPaymentMethodBreakdown()
    {
        try {
            $cacheKey = 'payment_method_breakdown_this_month';

            $breakdown = Cache::remember($cacheKey, 60, function () {
                return SellingPayment::where('created_at', '>=', Carbon::now()->startOfMonth())
                    ->selectRaw('payment_method, COUNT(*) as count, SUM(amount) as total')
                    ->groupBy('payment_method')
                    ->get()
                    ->map(function ($item) {
                        return [
                            'payment_method' => $item->payment_method,
                            'count' => (int) $item->count,
                            'total' => (int) $item->total,
                        ];
                    });
            });

            $message = null;
            if ($breakdown->isEmpty()) {
                $message = 'No transactions made this month.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => $breakdown,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching payment method breakdown: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the payment method breakdown. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTopSellingProducts()
    {
        try {
            $cacheKey = 'top_selling_products_this_month';

            $topProducts = Cache::remember($cacheKey, 60, function () {
                return ProductSellingTransaction::where('product_selling_transaction.created_at', '>=', Carbon::now()->startOfMonth())
                    ->join('product', 'product.id', '=', 'product_selling_transaction.product_id')
                    ->selectRaw('product.id as product_id, product.name as product_name, SUM(product_selling_transaction.quantity) as total_quantity')
                    ->groupBy('product.id', 'product.name')
                    ->orderByDesc('total_quantity')
                    ->take(5)
                    ->get()
                    ->map(function ($item) {
                        return [
                            'product_id' => $item->product_id,
                            'product_name' => $item->product_name,
                            'total_quantity' => (int) $item->total_quantity,
                        ];
                    });
            });

            $message = null;
            if ($topProducts->isEmpty()) {
                $message = 'No products sold this month.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => $topProducts,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching top selling products: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the top selling products. Please try again later.',
            ], 500);
        }
    }

    public function apiGetTopSuppliersBySales()
    {
        try {
            $cacheKey = 'top_suppliers_by_sales_this_month';

            // Priced from the snapshot taken at the moment of sale (#83), not
            // the product's current selling_price (issue #99). Prices move
            // between periods here - `next_selling_price` is promoted when a
            // period is activated - and stock resets weekly, so the same
            // product recurs at different prices. Valuing last week's sales at
            // today's price shifted vendors up or down unevenly, which for a
            // RANKING meant the order itself could come out wrong.
            //
            // COALESCE only covers rows written before the column existed and
            // somehow missed #83's backfill; in practice there should be none.
            $topSuppliers = Cache::remember($cacheKey, 60, function () {
                return ProductSellingTransaction::where('product_selling_transaction.created_at', '>=', Carbon::now()->startOfMonth())
                    ->join('product', 'product.id', '=', 'product_selling_transaction.product_id')
                    ->join('supplier', 'supplier.id', '=', 'product.supplier_id')
                    ->selectRaw('supplier.id as supplier_id, supplier.name as supplier_name, SUM(product_selling_transaction.quantity * COALESCE(product_selling_transaction.price, product.selling_price)) as estimated_value')
                    ->groupBy('supplier.id', 'supplier.name')
                    ->orderByDesc('estimated_value')
                    ->take(10)
                    ->get()
                    ->map(function ($item) {
                        return [
                            'supplier_id' => $item->supplier_id,
                            'supplier_name' => $item->supplier_name,
                            'estimated_value' => (int) $item->estimated_value,
                        ];
                    });
            });

            $message = null;
            if ($topSuppliers->isEmpty()) {
                $message = 'No sales attributable to any supplier this month.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => $topSuppliers,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching top suppliers by sales: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching the top suppliers by sales. Please try again later.',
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

    public function apiGetTodaySalesByUserAndSession()
    {
        try {
            $cacheKey = 'today_sales_by_user_and_session';

            $result = Cache::remember($cacheKey, 60, function () {
                $transactions = SellingTransaction::whereDate('created_at', Carbon::today())
                    ->with([
                        'user:id,name',
                        'selling_session:id,name',
                        'selling_payment:selling_transaction_id,amount',
                    ])
                    ->get();

                $breakdown = $transactions
                    ->groupBy(function ($transaction) {
                        return $transaction->session_id . '-' . $transaction->created_by;
                    })
                    ->map(function ($group) {
                        $first = $group->first();

                        return [
                            'session_id' => $first->session_id,
                            'session_name' => $first->selling_session->name ?? 'Unknown Session',
                            'user_id' => $first->created_by,
                            'user_name' => $first->user->name ?? 'Unknown User',
                            'transaction_count' => $group->count(),
                            'total_amount' => (int) $group->sum(function ($transaction) {
                                return $transaction->selling_payment->amount ?? 0;
                            }),
                        ];
                    })
                    ->sortByDesc('total_amount')
                    ->values();

                return [
                    'total_transactions_today' => $transactions->count(),
                    'total_sales_today' => (int) $breakdown->sum('total_amount'),
                    'breakdown' => $breakdown,
                ];
            });

            $message = null;
            if ($result['total_transactions_today'] === 0) {
                $message = 'No transactions have been made today.';
            }

            return response()->json([
                'status'  => 'success',
                'message' => $message,
                'data'    => $result,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching today's sales by user and session: " . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'An error occurred while fetching today\'s sales breakdown. Please try again later.',
            ], 500);
        }
    }
}
