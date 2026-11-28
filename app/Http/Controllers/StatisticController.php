<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Carbon\Carbon;
use App\Models\InSupplierProductTransaction;
use App\Models\OutSupplierProductTransaction;
use App\Models\ProductSellingTransaction;
use App\Models\SellingPayment;
use App\Models\SellingTransaction;
use App\Models\Supplier;
use App\Models\SupplierLock;
use Illuminate\Support\Facades\DB;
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

    /**
     * Get consignment financial summary (Gross Sales, Charity Cut, Vendor Payable)
     */
    public function apiGetConsignmentFinancialSummary()
    {
        try {
            $cacheKey = 'consignment_financial_summary_v1';

            $data = Cache::remember($cacheKey, 60, function () {
                $now = Carbon::now();
                $startThisMonth = $now->copy()->startOfMonth();
                $startLastMonth = $now->copy()->subMonth()->startOfMonth();
                $endLastMonth = $startThisMonth;

                $calcFinancials = function ($startDate, $endDate = null) {
                    $query = ProductSellingTransaction::join('product', 'product.id', '=', 'product_selling_transaction.product_id')
                        ->join('supplier', 'supplier.id', '=', 'product.supplier_id');

                    if ($startDate) {
                        $query->where('product_selling_transaction.created_at', '>=', $startDate);
                    }
                    if ($endDate) {
                        $query->where('product_selling_transaction.created_at', '<', $endDate);
                    }

                    $res = $query->selectRaw('
                        SUM(product_selling_transaction.quantity * COALESCE(product_selling_transaction.price, product.selling_price)) as gross_sales,
                        SUM(product_selling_transaction.quantity * COALESCE(product_selling_transaction.price, product.selling_price) * (COALESCE(supplier.charity_rate, 0) / 100)) as charity_cut,
                        SUM(product_selling_transaction.quantity * COALESCE(product_selling_transaction.price, product.selling_price) * ((100 - COALESCE(supplier.charity_rate, 0)) / 100)) as vendor_payable
                    ')->first();

                    return [
                        'gross_sales' => (int) ($res?->gross_sales ?? 0),
                        'charity_cut' => (int) ($res?->charity_cut ?? 0),
                        'vendor_payable' => (int) ($res?->vendor_payable ?? 0),
                    ];
                };

                $thisMonth = $calcFinancials($startThisMonth);
                $lastMonth = $calcFinancials($startLastMonth, $endLastMonth);
                $allTime = $calcFinancials(null);

                $avgCharityRate = (float) (Supplier::where('is_active', true)->avg('charity_rate') ?? 0);

                $calcGrowth = function ($current, $previous) {
                    if ($previous == 0) {
                        return $current > 0 ? 100.0 : 0.0;
                    }
                    return round((($current - $previous) / $previous) * 100, 1);
                };

                return [
                    'this_month' => $thisMonth,
                    'last_month' => $lastMonth,
                    'all_time' => $allTime,
                    'growth' => [
                        'gross_sales_pct' => $calcGrowth($thisMonth['gross_sales'], $lastMonth['gross_sales']),
                        'charity_cut_pct' => $calcGrowth($thisMonth['charity_cut'], $lastMonth['charity_cut']),
                        'vendor_payable_pct' => $calcGrowth($thisMonth['vendor_payable'], $lastMonth['vendor_payable']),
                    ],
                    'avg_charity_rate' => round($avgCharityRate, 1),
                ];
            });

            return response()->json([
                'status' => 'success',
                'data' => $data,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching consignment financial summary: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch consignment financial summary.',
            ], 500);
        }
    }

    /**
     * Get operational consignment stats (Deposited, Sold, Returned, Sell-Through %, Alerts & Variance)
     */
    public function apiGetConsignmentOperationalStats()
    {
        try {
            $cacheKey = 'consignment_operational_stats_v1';

            $data = Cache::remember($cacheKey, 60, function () {
                $startThisMonth = Carbon::now()->startOfMonth();

                $thisMonthDeposited = (int) InSupplierProductTransaction::where('created_at', '>=', $startThisMonth)->sum('supply_quantity');
                $allTimeDeposited = (int) InSupplierProductTransaction::sum('supply_quantity');

                $thisMonthSold = (int) ProductSellingTransaction::where('created_at', '>=', $startThisMonth)->sum('quantity');
                $allTimeSold = (int) ProductSellingTransaction::sum('quantity');

                $totalReturnedUnits = (int) OutSupplierProductTransaction::sum('real_quantity');

                $thisMonthSellThrough = $thisMonthDeposited > 0
                    ? round(($thisMonthSold / $thisMonthDeposited) * 100, 1)
                    : 0.0;

                $allTimeSellThrough = $allTimeDeposited > 0
                    ? round(($allTimeSold / $allTimeDeposited) * 100, 1)
                    : 0.0;

                $soldOutProducts = Product::where('stock_quantity', '<=', 0)
                    ->where('initial_quantity', '>', 0)
                    ->count();

                $lowStockProducts = Product::where('stock_quantity', '>', 0)
                    ->where('stock_quantity', '<=', 5)
                    ->count();

                $varianceStats = OutSupplierProductTransaction::selectRaw('
                    COUNT(*) as total_records,
                    SUM(CASE WHEN declaration = "SAMA" THEN 1 ELSE 0 END) as sama_count,
                    SUM(CASE WHEN declaration = "KURANG" THEN 1 ELSE 0 END) as kurang_count,
                    SUM(CASE WHEN declaration = "LEBIH" THEN 1 ELSE 0 END) as lebih_count,
                    SUM(differences_quantity) as total_differences_qty,
                    SUM(variance_amount) as total_variance_amount
                ')->first();

                $totalRecords = (int) ($varianceStats?->total_records ?? 0);
                $samaCount = (int) ($varianceStats?->sama_count ?? 0);
                $accuracyRate = $totalRecords > 0
                    ? round(($samaCount / $totalRecords) * 100, 1)
                    : 100.0;

                return [
                    'deposited_units' => [
                        'this_month' => $thisMonthDeposited,
                        'all_time' => $allTimeDeposited,
                    ],
                    'sold_units' => [
                        'this_month' => $thisMonthSold,
                        'all_time' => $allTimeSold,
                    ],
                    'returned_units' => $totalReturnedUnits,
                    'sell_through_rate' => [
                        'this_month' => $thisMonthSellThrough,
                        'all_time' => $allTimeSellThrough,
                    ],
                    'stock_alerts' => [
                        'sold_out_count' => $soldOutProducts,
                        'low_stock_count' => $lowStockProducts,
                    ],
                    'variance' => [
                        'total_records' => $totalRecords,
                        'sama_count' => $samaCount,
                        'kurang_count' => (int) ($varianceStats?->kurang_count ?? 0),
                        'lebih_count' => (int) ($varianceStats?->lebih_count ?? 0),
                        'total_differences_qty' => (int) ($varianceStats?->total_differences_qty ?? 0),
                        'total_variance_amount' => (int) ($varianceStats?->total_variance_amount ?? 0),
                        'accuracy_rate' => $accuracyRate,
                    ],
                ];
            });

            return response()->json([
                'status' => 'success',
                'data' => $data,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching consignment operational stats: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch consignment operational stats.',
            ], 500);
        }
    }

    /**
     * Get vendor cycle status (Active selling, Counting, Submitted)
     */
    public function apiGetVendorCycleStatus()
    {
        try {
            $cacheKey = 'vendor_cycle_status_v1';

            $data = Cache::remember($cacheKey, 60, function () {
                $today = today();
                $totalActiveVendors = Supplier::where('is_active', true)->count();

                $locksToday = SupplierLock::whereDate('lock_date', $today)->get();
                $countingCount = $locksToday->where('status', SupplierLock::STATUS_COUNTING)->count();
                $submittedCount = $locksToday->where('status', SupplierLock::STATUS_SUBMITTED)->count();

                $activeSelling = max(0, $totalActiveVendors - ($countingCount + $submittedCount));
                $settlementRate = $totalActiveVendors > 0
                    ? round(($submittedCount / $totalActiveVendors) * 100, 1)
                    : 0.0;

                return [
                    'total_vendors' => $totalActiveVendors,
                    'active_selling' => $activeSelling,
                    'counting' => $countingCount,
                    'submitted' => $submittedCount,
                    'settlement_rate' => $settlementRate,
                ];
            });

            return response()->json([
                'status' => 'success',
                'data' => $data,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching vendor cycle status: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch vendor cycle status.',
            ], 500);
        }
    }

    /**
     * Get consignment vendor leaderboard with split financials
     */
    public function apiGetConsignmentVendorLeaderboard()
    {
        try {
            $cacheKey = 'consignment_vendor_leaderboard_v1';

            $data = Cache::remember($cacheKey, 60, function () {
                $topVendors = ProductSellingTransaction::join('product', 'product.id', '=', 'product_selling_transaction.product_id')
                    ->join('supplier', 'supplier.id', '=', 'product.supplier_id')
                    ->selectRaw('
                        supplier.id as supplier_id,
                        supplier.name as supplier_name,
                        COALESCE(supplier.charity_rate, 0) as charity_rate,
                        SUM(product_selling_transaction.quantity) as units_sold,
                        SUM(product_selling_transaction.quantity * COALESCE(product_selling_transaction.price, product.selling_price)) as gross_sales,
                        SUM(product_selling_transaction.quantity * COALESCE(product_selling_transaction.price, product.selling_price) * (COALESCE(supplier.charity_rate, 0) / 100)) as charity_cut,
                        SUM(product_selling_transaction.quantity * COALESCE(product_selling_transaction.price, product.selling_price) * ((100 - COALESCE(supplier.charity_rate, 0)) / 100)) as vendor_payable
                    ')
                    ->groupBy('supplier.id', 'supplier.name', 'supplier.charity_rate')
                    ->orderByDesc('gross_sales')
                    ->take(10)
                    ->get()
                    ->map(function ($item) {
                        return [
                            'supplier_id' => $item->supplier_id,
                            'supplier_name' => $item->supplier_name,
                            'charity_rate' => (float) $item->charity_rate,
                            'units_sold' => (int) $item->units_sold,
                            'gross_sales' => (int) $item->gross_sales,
                            'charity_cut' => (int) $item->charity_cut,
                            'vendor_payable' => (int) $item->vendor_payable,
                        ];
                    });

                return $topVendors;
            });

            return response()->json([
                'status' => 'success',
                'data' => $data,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching consignment vendor leaderboard: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch consignment vendor leaderboard.',
            ], 500);
        }
    }

    /**
     * Get multi-dimensional comparison metrics: YoY (Year-over-Year), MoM (Month-over-Month), WoW (Week-over-Week)
     */
    public function apiGetComparisonMetrics()
    {
        try {
            $cacheKey = 'comparison_metrics_v1';

            $data = Cache::remember($cacheKey, 60, function () {
                $avgCharityRate = (float) (Supplier::where('is_active', true)->avg('charity_rate') ?? 10) / 100;

                $calcGrowth = function ($curr, $prev) {
                    if (!$prev || $prev == 0) {
                        return $curr > 0 ? 100.0 : 0.0;
                    }
                    return round((($curr - $prev) / $prev) * 100, 1);
                };

                // 1. WoW (Week-over-Week / Antar Siklus Mingguan)
                $weeksDeposited = InSupplierProductTransaction::selectRaw('YEARWEEK(created_at, 1) as yw, SUM(supply_quantity) as total')
                    ->groupBy('yw')
                    ->pluck('total', 'yw');

                $weeksSold = ProductSellingTransaction::selectRaw('YEARWEEK(created_at, 1) as yw, SUM(quantity) as total')
                    ->groupBy('yw')
                    ->pluck('total', 'yw');

                $weeksRaw = SellingPayment::selectRaw('
                    YEARWEEK(created_at, 1) as yw,
                    MIN(created_at) as start_date,
                    MAX(created_at) as end_date,
                    SUM(amount) as total_sales,
                    COUNT(*) as total_trx
                ')
                ->groupBy('yw')
                ->orderByDesc('yw')
                ->take(8)
                ->get();

                $weeksFormatted = $weeksRaw->map(function ($w) use ($avgCharityRate, $weeksDeposited, $weeksSold) {
                    $start = Carbon::parse($w->start_date);
                    $end = Carbon::parse($w->end_date);
                    $label = $start->isSameDay($end)
                        ? $start->format('d M Y')
                        : $start->format('d M') . ' - ' . $end->format('d M Y');
                    $sales = (int) $w->total_sales;
                    $trx = (int) $w->total_trx;
                    $avg = (int) ($trx > 0 ? $sales / $trx : 0);
                    $charityCut = (int) ($sales * $avgCharityRate);
                    $vendorPayable = $sales - $charityCut;
                    $dep = (int) ($weeksDeposited[$w->yw] ?? 0);
                    $sold = (int) ($weeksSold[$w->yw] ?? 0);
                    $st = $dep > 0 ? round(($sold / $dep) * 100, 1) : 0.0;

                    return [
                        'yw' => $w->yw,
                        'label' => $label,
                        'short_label' => 'W' . substr((string) $w->yw, 4),
                        'sales' => $sales,
                        'transactions' => $trx,
                        'avg_basket' => $avg,
                        'charity_cut' => $charityCut,
                        'vendor_payable' => $vendorPayable,
                        'deposited' => $dep,
                        'sold' => $sold,
                        'sell_through_rate' => $st,
                    ];
                });

                $currentWeek = $weeksFormatted->first();
                $prevWeek = $weeksFormatted->count() > 1 ? $weeksFormatted->get(1) : null;
                // If top item only has few dummy transactions, pick the two full active cycles
                if ($currentWeek && $currentWeek['transactions'] <= 5 && $weeksFormatted->count() > 2) {
                    $currentWeek = $weeksFormatted->get(1);
                    $prevWeek = $weeksFormatted->get(2);
                }

                $wow = [
                    'current' => $currentWeek ?? [
                        'label' => 'Minggu Ini',
                        'short_label' => 'Now',
                        'sales' => 0,
                        'transactions' => 0,
                        'avg_basket' => 0,
                        'charity_cut' => 0,
                        'vendor_payable' => 0,
                        'deposited' => 0,
                        'sold' => 0,
                        'sell_through_rate' => 0,
                    ],
                    'previous' => $prevWeek ?? [
                        'label' => 'Minggu Lalu',
                        'short_label' => 'Prev',
                        'sales' => 0,
                        'transactions' => 0,
                        'avg_basket' => 0,
                        'charity_cut' => 0,
                        'vendor_payable' => 0,
                        'deposited' => 0,
                        'sold' => 0,
                        'sell_through_rate' => 0,
                    ],
                    'growth' => [
                        'sales_pct' => $calcGrowth($currentWeek['sales'] ?? 0, $prevWeek['sales'] ?? 0),
                        'transactions_pct' => $calcGrowth($currentWeek['transactions'] ?? 0, $prevWeek['transactions'] ?? 0),
                        'avg_basket_pct' => $calcGrowth($currentWeek['avg_basket'] ?? 0, $prevWeek['avg_basket'] ?? 0),
                        'charity_cut_pct' => $calcGrowth($currentWeek['charity_cut'] ?? 0, $prevWeek['charity_cut'] ?? 0),
                        'vendor_payable_pct' => $calcGrowth($currentWeek['vendor_payable'] ?? 0, $prevWeek['vendor_payable'] ?? 0),
                        'sell_through_pct' => $calcGrowth($currentWeek['sell_through_rate'] ?? 0, $prevWeek['sell_through_rate'] ?? 0),
                    ],
                    'history' => $weeksFormatted->reverse()->values(),
                ];

                // 2. MoM (Month-over-Month / Bulanan)
                $monthsDeposited = InSupplierProductTransaction::selectRaw('YEAR(created_at) as y, MONTH(created_at) as m, SUM(supply_quantity) as total')
                    ->groupBy('y', 'm')
                    ->get()
                    ->keyBy(fn ($item) => $item->y . '-' . str_pad($item->m, 2, '0', STR_PAD_LEFT));

                $monthsSold = ProductSellingTransaction::selectRaw('YEAR(created_at) as y, MONTH(created_at) as m, SUM(quantity) as total')
                    ->groupBy('y', 'm')
                    ->get()
                    ->keyBy(fn ($item) => $item->y . '-' . str_pad($item->m, 2, '0', STR_PAD_LEFT));

                $monthsRaw = SellingPayment::selectRaw('
                    YEAR(created_at) as y,
                    MONTH(created_at) as m,
                    MIN(created_at) as start_date,
                    SUM(amount) as total_sales,
                    COUNT(*) as total_trx
                ')
                ->groupBy('y', 'm')
                ->orderByDesc('y')
                ->orderByDesc('m')
                ->take(8)
                ->get();

                $monthsFormatted = $monthsRaw->map(function ($m) use ($avgCharityRate, $monthsDeposited, $monthsSold) {
                    $periodKey = $m->y . '-' . str_pad($m->m, 2, '0', STR_PAD_LEFT);
                    $date = Carbon::parse($m->start_date);
                    $sales = (int) $m->total_sales;
                    $trx = (int) $m->total_trx;
                    $avg = (int) ($trx > 0 ? $sales / $trx : 0);
                    $charityCut = (int) ($sales * $avgCharityRate);
                    $vendorPayable = $sales - $charityCut;
                    $dep = (int) ($monthsDeposited->get($periodKey)?->total ?? 0);
                    $sold = (int) ($monthsSold->get($periodKey)?->total ?? 0);
                    $st = $dep > 0 ? round(($sold / $dep) * 100, 1) : 0.0;

                    return [
                        'period' => $periodKey,
                        'label' => $date->format('F Y'),
                        'short_label' => $date->format('M'),
                        'sales' => $sales,
                        'transactions' => $trx,
                        'avg_basket' => $avg,
                        'charity_cut' => $charityCut,
                        'vendor_payable' => $vendorPayable,
                        'deposited' => $dep,
                        'sold' => $sold,
                        'sell_through_rate' => $st,
                    ];
                });

                $currentMonth = $monthsFormatted->first();
                $prevMonth = $monthsFormatted->count() > 1 ? $monthsFormatted->get(1) : null;
                if ($currentMonth && $currentMonth['transactions'] <= 5 && $monthsFormatted->count() > 2) {
                    $currentMonth = $monthsFormatted->get(1);
                    $prevMonth = $monthsFormatted->get(2);
                }

                $mom = [
                    'current' => $currentMonth ?? [
                        'label' => 'Bulan Ini',
                        'short_label' => 'Now',
                        'sales' => 0,
                        'transactions' => 0,
                        'avg_basket' => 0,
                        'charity_cut' => 0,
                        'vendor_payable' => 0,
                        'deposited' => 0,
                        'sold' => 0,
                        'sell_through_rate' => 0,
                    ],
                    'previous' => $prevMonth ?? [
                        'label' => 'Bulan Lalu',
                        'short_label' => 'Prev',
                        'sales' => 0,
                        'transactions' => 0,
                        'avg_basket' => 0,
                        'charity_cut' => 0,
                        'vendor_payable' => 0,
                        'deposited' => 0,
                        'sold' => 0,
                        'sell_through_rate' => 0,
                    ],
                    'growth' => [
                        'sales_pct' => $calcGrowth($currentMonth['sales'] ?? 0, $prevMonth['sales'] ?? 0),
                        'transactions_pct' => $calcGrowth($currentMonth['transactions'] ?? 0, $prevMonth['transactions'] ?? 0),
                        'avg_basket_pct' => $calcGrowth($currentMonth['avg_basket'] ?? 0, $prevMonth['avg_basket'] ?? 0),
                        'charity_cut_pct' => $calcGrowth($currentMonth['charity_cut'] ?? 0, $prevMonth['charity_cut'] ?? 0),
                        'vendor_payable_pct' => $calcGrowth($currentMonth['vendor_payable'] ?? 0, $prevMonth['vendor_payable'] ?? 0),
                        'sell_through_pct' => $calcGrowth($currentMonth['sell_through_rate'] ?? 0, $prevMonth['sell_through_rate'] ?? 0),
                    ],
                    'history' => $monthsFormatted->reverse()->values(),
                ];

                // 3. YoY (Year-over-Year / Tahunan)
                $currentYear = (int) Carbon::now()->year;
                $lastYear = $currentYear - 1;

                $currentYearByMonth = SellingPayment::whereYear('created_at', $currentYear)
                    ->selectRaw('MONTH(created_at) as m, SUM(amount) as total, COUNT(*) as trx')
                    ->groupBy('m')
                    ->get()
                    ->keyBy('m');

                $lastYearByMonth = SellingPayment::whereYear('created_at', $lastYear)
                    ->selectRaw('MONTH(created_at) as m, SUM(amount) as total, COUNT(*) as trx')
                    ->groupBy('m')
                    ->get()
                    ->keyBy('m');

                $monthlyComparison = [];
                for ($m = 1; $m <= 12; $m++) {
                    $curItem = $currentYearByMonth->get($m);
                    $lastItem = $lastYearByMonth->get($m);
                    $curTotal = (int) ($curItem?->total ?? 0);
                    $lastTotal = (int) ($lastItem?->total ?? 0);

                    $monthlyComparison[] = [
                        'month' => Carbon::create()->month($m)->format('M'),
                        'month_name' => Carbon::create()->month($m)->format('F'),
                        'this_year' => $curTotal,
                        'last_year' => $lastTotal,
                        'this_year_trx' => (int) ($curItem?->trx ?? 0),
                        'last_year_trx' => (int) ($lastItem?->trx ?? 0),
                        'growth_pct' => $calcGrowth($curTotal, $lastTotal),
                    ];
                }

                $totalThisYear = (int) $currentYearByMonth->sum('total');
                $totalLastYear = (int) $lastYearByMonth->sum('total');
                $trxThisYear = (int) $currentYearByMonth->sum('trx');
                $trxLastYear = (int) $lastYearByMonth->sum('trx');
                $avgThisYear = $trxThisYear > 0 ? (int) ($totalThisYear / $trxThisYear) : 0;
                $avgLastYear = $trxLastYear > 0 ? (int) ($totalLastYear / $trxLastYear) : 0;
                $charityThisYear = (int) ($totalThisYear * $avgCharityRate);
                $charityLastYear = (int) ($totalLastYear * $avgCharityRate);
                $vendorPayableThisYear = $totalThisYear - $charityThisYear;
                $vendorPayableLastYear = $totalLastYear - $charityLastYear;

                $depThisYear = (int) InSupplierProductTransaction::whereYear('created_at', $currentYear)->sum('supply_quantity');
                $soldThisYear = (int) ProductSellingTransaction::whereYear('created_at', $currentYear)->sum('quantity');
                $stThisYear = $depThisYear > 0 ? round(($soldThisYear / $depThisYear) * 100, 1) : 0.0;

                $depLastYear = (int) InSupplierProductTransaction::whereYear('created_at', $lastYear)->sum('supply_quantity');
                $soldLastYear = (int) ProductSellingTransaction::whereYear('created_at', $lastYear)->sum('quantity');
                $stLastYear = $depLastYear > 0 ? round(($soldLastYear / $depLastYear) * 100, 1) : 0.0;

                $yoy = [
                    'current' => [
                        'label' => "Tahun {$currentYear}",
                        'short_label' => (string) $currentYear,
                        'sales' => $totalThisYear,
                        'transactions' => $trxThisYear,
                        'avg_basket' => $avgThisYear,
                        'charity_cut' => $charityThisYear,
                        'vendor_payable' => $vendorPayableThisYear,
                        'deposited' => $depThisYear,
                        'sold' => $soldThisYear,
                        'sell_through_rate' => $stThisYear,
                    ],
                    'previous' => [
                        'label' => "Tahun {$lastYear}",
                        'short_label' => (string) $lastYear,
                        'sales' => $totalLastYear,
                        'transactions' => $trxLastYear,
                        'avg_basket' => $avgLastYear,
                        'charity_cut' => $charityLastYear,
                        'vendor_payable' => $vendorPayableLastYear,
                        'deposited' => $depLastYear,
                        'sold' => $soldLastYear,
                        'sell_through_rate' => $stLastYear,
                    ],
                    'growth' => [
                        'sales_pct' => $calcGrowth($totalThisYear, $totalLastYear),
                        'transactions_pct' => $calcGrowth($trxThisYear, $trxLastYear),
                        'avg_basket_pct' => $calcGrowth($avgThisYear, $avgLastYear),
                        'charity_cut_pct' => $calcGrowth($charityThisYear, $charityLastYear),
                        'vendor_payable_pct' => $calcGrowth($vendorPayableThisYear, $vendorPayableLastYear),
                        'sell_through_pct' => $calcGrowth($stThisYear, $stLastYear),
                    ],
                    'current_year' => $currentYear,
                    'last_year' => $lastYear,
                    'current_total' => $totalThisYear,
                    'last_total' => $totalLastYear,
                    'current_transactions' => $trxThisYear,
                    'last_transactions' => $trxLastYear,
                    'monthly_comparison' => $monthlyComparison,
                ];

                return [
                    'wow' => $wow,
                    'mom' => $mom,
                    'yoy' => $yoy,
                ];
            });

            return response()->json([
                'status' => 'success',
                'data' => $data,
            ], 200);
        } catch (\Throwable $e) {
            Log::error("Error fetching comparison metrics: " . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch comparison metrics.',
            ], 500);
        }
    }
}
