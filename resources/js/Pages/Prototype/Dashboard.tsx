import CashierSessionSection from "@/Components/Prototype/Dashboard/CashierSessionSection";
import ComparisonMetricsSection from "@/Components/Prototype/Dashboard/ComparisonMetricsSection";
import ConsignmentAnalyticsSection from "@/Components/Prototype/Dashboard/ConsignmentAnalyticsSection";
import DashboardHeader from "@/Components/Prototype/Dashboard/DashboardHeader";
import HeroKpis from "@/Components/Prototype/Dashboard/HeroKpis";
import LeaderboardsSection from "@/Components/Prototype/Dashboard/LeaderboardsSection";
import PaymentMethodSection from "@/Components/Prototype/Dashboard/PaymentMethodSection";
import RecentSalesSection from "@/Components/Prototype/Dashboard/RecentSalesSection";
import SalesTrendAnalytics from "@/Components/Prototype/Dashboard/SalesTrendAnalytics";
import {
    AverageTransactionValueData,
    ComparisonMetricsResponse,
    ConsignmentFinancialResponse,
    ConsignmentOperationalResponse,
    ConsignmentVendorItem,
    LatestSalesResponse,
    PaymentMethodBreakdownRow,
    PaymentMethodMonthItem,
    ProductCountData,
    SixMonthSalesPoint,
    SupplierCountData,
    TodaySalesResponse,
    TopProductRow,
    TopSupplierRow,
    TotalSalesData,
    TotalTransactionsData,
    VendorCycleStatusResponse,
    YoYResponse,
} from "@/Components/Prototype/Dashboard/types";
import { toast } from "@/hooks/use-toast";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps } from "@/types";
import { Head } from "@inertiajs/react";
import React, { useEffect, useState } from "react";

const MONTH_FMT = new Intl.DateTimeFormat("en-US", { month: "long" });

function lastSixMonthsFullNames(): string[] {
    const names: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        names.push(MONTH_FMT.format(d));
    }
    return names;
}

export default function PrototypeDashboard({ auth }: PageProps) {
    const authToken = auth.token;
    useEffect(() => {
        if (authToken) {
            sessionStorage.setItem("authToken", authToken);
        }
    }, [authToken]);

    // Active Navigation / Filter Tab
    const [activeTab, setActiveTab] = useState<string>("all");

    // Loading & Refresh State
    const [loading, setLoading] = useState<boolean>(true);
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

    // Stats State
    const [totalSales, setTotalSales] = useState<TotalSalesData>({
        last_month: 0,
        this_month: 0,
    });
    const [todaySales, setTodaySales] = useState<TodaySalesResponse>({
        total_sales_today: 0,
        total_transactions_today: 0,
        breakdown: [],
    });
    const [totalTransactions, setTotalTransactions] =
        useState<TotalTransactionsData>({
            last_month: 0,
            this_month: 0,
        });
    const [avgTransactionValue, setAvgTransactionValue] =
        useState<AverageTransactionValueData>({
            last_month: 0,
            this_month: 0,
        });
    const [productCount, setProductCount] = useState<ProductCountData>({
        total_product: 0,
        new_product: 0,
    });
    const [supplierCount, setSupplierCount] = useState<SupplierCountData>({
        total_supplier: 0,
        new_supplier: 0,
    });
    const [paymentBreakdown, setPaymentBreakdown] = useState<
        PaymentMethodBreakdownRow[]
    >([]);
    const [sixMonthSales, setSixMonthSales] = useState<SixMonthSalesPoint[]>([]);
    const [paymentStatsRaw, setPaymentStatsRaw] = useState<
        Record<string, PaymentMethodMonthItem[]>
    >({});
    const [yoyData, setYoyData] = useState<YoYResponse | null>(null);
    const [topProducts, setTopProducts] = useState<TopProductRow[]>([]);
    const [topSuppliers, setTopSuppliers] = useState<TopSupplierRow[]>([]);
    const [latestSales, setLatestSales] = useState<LatestSalesResponse>({
        today_sales: 0,
        latest_sales: [],
    });
    const [consignmentFinancial, setConsignmentFinancial] =
        useState<ConsignmentFinancialResponse | null>(null);
    const [consignmentOperational, setConsignmentOperational] =
        useState<ConsignmentOperationalResponse | null>(null);
    const [vendorCycle, setVendorCycle] =
        useState<VendorCycleStatusResponse | null>(null);
    const [consignmentLeaderboard, setConsignmentLeaderboard] = useState<
        ConsignmentVendorItem[]
    >([]);
    const [comparisonData, setComparisonData] =
        useState<ComparisonMetricsResponse | null>(null);

    const fetchAllData = async (isManualRefresh = false) => {
        if (isManualRefresh) {
            setIsRefreshing(true);
        } else {
            setLoading(true);
        }

        try {
            const [
                salesRes,
                todaySalesRes,
                trxRes,
                avgRes,
                prodRes,
                suppRes,
                paymentRes,
                trendRes,
                qrRes,
                yoyRes,
                topProdRes,
                topSuppRes,
                recentRes,
                conFinRes,
                conOpsRes,
                conCycleRes,
                conLdrRes,
                compRes,
            ] = await Promise.all([
                fetch(route("api.stats.sales-total")),
                fetch(route("api.stats.today-sales-breakdown")),
                fetch(route("api.stats.all")),
                fetch(route("api.stats.avg-transaction-value")),
                fetch(route("api.stats.product-total")),
                fetch(route("api.stats.supplier-total")),
                fetch(route("api.stats.payment-method-breakdown")),
                fetch(route("api.stats.total")),
                fetch(route("api.stats.qr-total")),
                fetch(route("api.stats.sales-yoy")),
                fetch(route("api.stats.top-products")),
                fetch(route("api.stats.top-suppliers")),
                fetch(route("api.stats.latest-sales")),
                fetch(route("api.stats.consignment-financial")),
                fetch(route("api.stats.consignment-operational")),
                fetch(route("api.stats.consignment-vendor-cycle")),
                fetch(route("api.stats.consignment-leaderboard")),
                fetch(route("api.stats.comparisons")),
            ]);

            if (salesRes.ok) {
                const json = await salesRes.json();
                setTotalSales(json.data || { last_month: 0, this_month: 0 });
            }

            if (todaySalesRes.ok) {
                const json = await todaySalesRes.json();
                setTodaySales(
                    json.data || {
                        total_sales_today: 0,
                        total_transactions_today: 0,
                        breakdown: [],
                    }
                );
            }

            if (trxRes.ok) {
                const json = await trxRes.json();
                setTotalTransactions(
                    json.data || { last_month: 0, this_month: 0 }
                );
            }

            if (avgRes.ok) {
                const json = await avgRes.json();
                setAvgTransactionValue(
                    json.data || { last_month: 0, this_month: 0 }
                );
            }

            if (prodRes.ok) {
                const json = await prodRes.json();
                setProductCount(
                    json.data || { total_product: 0, new_product: 0 }
                );
            }

            if (suppRes.ok) {
                const json = await suppRes.json();
                setSupplierCount(
                    json.data || { total_supplier: 0, new_supplier: 0 }
                );
            }

            if (paymentRes.ok) {
                const json = await paymentRes.json();
                setPaymentBreakdown(json.data || []);
            }

            if (trendRes.ok) {
                const json = await trendRes.json();
                const raw = Array.isArray(json.data) ? json.data : [];
                const windowMonths = lastSixMonthsFullNames();
                const byMonth = new Map<string, number>(
                    raw.map((p: any) => [
                        p.month,
                        Number.isFinite(p.total) ? p.total : 0,
                    ])
                );
                setSixMonthSales(
                    windowMonths.map((m) => ({
                        month: m,
                        total: byMonth.get(m) ?? 0,
                    }))
                );
            }

            if (qrRes.ok) {
                const json = await qrRes.json();
                setPaymentStatsRaw(json.data || {});
            }

            if (yoyRes.ok) {
                const json = await yoyRes.json();
                setYoyData(json.data || null);
            }

            if (topProdRes.ok) {
                const json = await topProdRes.json();
                setTopProducts(json.data || []);
            }

            if (topSuppRes.ok) {
                const json = await topSuppRes.json();
                setTopSuppliers(json.data || []);
            }

            if (recentRes.ok) {
                const json = await recentRes.json();
                setLatestSales(
                    json.data || { today_sales: 0, latest_sales: [] }
                );
            }

            if (conFinRes.ok) {
                const json = await conFinRes.json();
                setConsignmentFinancial(json.data || null);
            }

            if (conOpsRes.ok) {
                const json = await conOpsRes.json();
                setConsignmentOperational(json.data || null);
            }

            if (conCycleRes.ok) {
                const json = await conCycleRes.json();
                setVendorCycle(json.data || null);
            }

            if (conLdrRes.ok) {
                const json = await conLdrRes.json();
                setConsignmentLeaderboard(json.data || []);
            }

            if (compRes.ok) {
                const json = await compRes.json();
                setComparisonData(json.data || null);
            }

            setLastUpdated(new Date());

            if (isManualRefresh) {
                toast({
                    title: "Sinkronisasi Berhasil",
                    description: "Data statistik telah disegarkan dari server kasir.",
                });
            }
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Mengambil Data",
                description: err.message || "Terjadi kendala saat memuat data statistik.",
            });
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    const fetchLatestSalesOnly = async () => {
        try {
            setIsRefreshing(true);
            const res = await fetch(route("api.stats.latest-sales"));
            if (res.ok) {
                const json = await res.json();
                setLatestSales(json.data || { today_sales: 0, latest_sales: [] });
            }
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Gagal menyegarkan transaksi kasir terkini.",
            });
        } finally {
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Prototipe Dashboard V2 - Statistik Penjualan" />

            <div className="mx-auto max-w-[1600px] px-3 sm:px-6 py-4 space-y-4">
                {/* 1. Header & Navigation Controls */}
                <DashboardHeader
                    user={auth.user}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onRefreshAll={() => fetchAllData(true)}
                    isRefreshing={isRefreshing}
                    lastUpdated={lastUpdated}
                />

                {/* 2. Hero KPI Cards & Quick Status Strip */}
                <HeroKpis
                    loading={loading}
                    totalSales={totalSales}
                    todaySales={todaySales}
                    totalTransactions={totalTransactions}
                    avgTransactionValue={avgTransactionValue}
                    productCount={productCount}
                    supplierCount={supplierCount}
                    comparisonData={comparisonData}
                />

                {/* 3. Consignment & Profit Share Section (Titip Jual) */}
                {(activeTab === "all" || activeTab === "consignment") && (
                    <ConsignmentAnalyticsSection
                        loading={loading}
                        financial={consignmentFinancial}
                        operational={consignmentOperational}
                        vendorCycle={vendorCycle}
                        vendorLeaderboard={consignmentLeaderboard}
                        comparisonData={comparisonData}
                    />
                )}

                {/* 4. Multi-dimensional Comparison Metrics (YoY, MoM, WoW) */}
                {(activeTab === "all" || activeTab === "comparisons") && (
                    <ComparisonMetricsSection
                        loading={loading}
                        data={comparisonData}
                    />
                )}

                {/* 3. Main Trend Analytics Section */}
                {(activeTab === "all" || activeTab === "trends") && (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                        <div className="xl:col-span-8 flex flex-col">
                            <SalesTrendAnalytics
                                loading={loading}
                                sixMonthSales={sixMonthSales}
                                paymentStatsRaw={paymentStatsRaw}
                                yoyData={yoyData}
                            />
                        </div>
                        <div className="xl:col-span-4 flex flex-col">
                            <PaymentMethodSection
                                loading={loading}
                                breakdown={paymentBreakdown}
                            />
                        </div>
                    </div>
                )}

                {/* 4. Operational & Cashier Session Section */}
                {(activeTab === "all" || activeTab === "operations") && (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                        <div className="xl:col-span-5 flex flex-col">
                            <CashierSessionSection
                                loading={loading}
                                todaySales={todaySales}
                            />
                        </div>
                        <div className="xl:col-span-7 flex flex-col">
                            <RecentSalesSection
                                loading={loading}
                                latestSales={latestSales}
                                onRefresh={fetchLatestSalesOnly}
                                isRefreshing={isRefreshing}
                            />
                        </div>
                    </div>
                )}

                {/* 5. Leaderboards Section (Top Products & Top Suppliers) */}
                {(activeTab === "all" || activeTab === "leaderboards") && (
                    <LeaderboardsSection
                        loading={loading}
                        topProducts={topProducts}
                        topSuppliers={topSuppliers}
                    />
                )}
            </div>
        </AuthenticatedLayout>
    );
}
