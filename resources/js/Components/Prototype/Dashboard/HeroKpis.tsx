import { Skeleton } from "@/Components/ui/skeleton";
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    CircleDollarSign,
    Minus,
    Package,
    Receipt,
    ShoppingBag,
    Store,
    Users,
} from "lucide-react";
import React, { useState } from "react";
import {
    AverageTransactionValueData,
    ComparisonMetricsResponse,
    ProductCountData,
    SupplierCountData,
    TodaySalesResponse,
    TotalSalesData,
    TotalTransactionsData,
} from "./types";
import {
    calculatePercentageChange,
    formatCompactRupiah,
    formatRupiah,
} from "./utils";

interface HeroKpisProps {
    loading: boolean;
    totalSales: TotalSalesData;
    todaySales: TodaySalesResponse;
    totalTransactions: TotalTransactionsData;
    avgTransactionValue: AverageTransactionValueData;
    productCount: ProductCountData;
    supplierCount: SupplierCountData;
    comparisonData?: ComparisonMetricsResponse | null;
}

export default function HeroKpis({
    loading,
    totalSales,
    todaySales,
    totalTransactions,
    avgTransactionValue,
    productCount,
    supplierCount,
    comparisonData,
}: HeroKpisProps) {
    // Independent period selection per card
    const [salesPeriod, setSalesPeriod] = useState<"wow" | "mom" | "yoy">("mom");
    const [trxPeriod, setTrxPeriod] = useState<"wow" | "mom" | "yoy">("mom");
    const [atvPeriod, setAtvPeriod] = useState<"wow" | "mom" | "yoy">("mom");

    const renderPillSwitcher = (
        current: "wow" | "mom" | "yoy",
        onChange: (val: "wow" | "mom" | "yoy") => void,
        options: ("wow" | "mom" | "yoy")[] = ["wow", "mom", "yoy"]
    ) => (
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded border border-slate-200/80 dark:border-slate-700/80 text-[10px]">
            {options.map((m) => (
                <button
                    key={m}
                    type="button"
                    onClick={() => onChange(m)}
                    className={`px-1.5 py-0.5 rounded font-medium uppercase transition-colors ${
                        current === m
                            ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-bold"
                            : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                    }`}
                >
                    {m}
                </button>
            ))}
        </div>
    );

    const renderGrowthBadge = (pct: number | undefined) => {
        if (pct === undefined || pct === null) return null;
        const isUp = pct > 0;
        const isDown = pct < 0;

        return (
            <span
                className={`inline-flex items-center text-[11px] font-bold px-1.5 py-0.2 rounded ${
                    isUp
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60"
                        : isDown
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                }`}
            >
                {isUp ? (
                    <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                ) : isDown ? (
                    <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                ) : (
                    <Minus className="h-3 w-3 mr-0.5 inline" />
                )}
                {isUp ? `+${pct}%` : `${pct}%`}
            </span>
        );
    };

    // Calculate dynamic card metrics based on active period
    const salesCard = (() => {
        if (!comparisonData) {
            const chg = calculatePercentageChange(totalSales.this_month, totalSales.last_month);
            return {
                value: totalSales.this_month,
                label: "Pendapatan Bulan Ini",
                previousValue: totalSales.last_month,
                previousLabel: "lalu",
                growth: chg.percentage ?? 0,
            };
        }
        if (salesPeriod === "wow") {
            return {
                value: comparisonData.wow.current.sales,
                label: `Penjualan ${comparisonData.wow.current.short_label}`,
                previousValue: comparisonData.wow.previous.sales,
                previousLabel: comparisonData.wow.previous.short_label,
                growth: comparisonData.wow.growth.sales_pct,
            };
        }
        if (salesPeriod === "yoy") {
            return {
                value: comparisonData.yoy.current.sales,
                label: `Penjualan Thn ${comparisonData.yoy.current.short_label}`,
                previousValue: comparisonData.yoy.previous.sales,
                previousLabel: comparisonData.yoy.previous.short_label,
                growth: comparisonData.yoy.growth.sales_pct,
            };
        }
        return {
            value: comparisonData.mom.current.sales,
            label: `Penjualan ${comparisonData.mom.current.short_label}`,
            previousValue: comparisonData.mom.previous.sales,
            previousLabel: comparisonData.mom.previous.short_label,
            growth: comparisonData.mom.growth.sales_pct,
        };
    })();

    const trxCard = (() => {
        if (!comparisonData) {
            const chg = calculatePercentageChange(totalTransactions.this_month, totalTransactions.last_month);
            return {
                value: totalTransactions.this_month,
                label: "Transaksi Bulan Ini",
                previousValue: totalTransactions.last_month,
                previousLabel: "lalu",
                growth: chg.percentage ?? 0,
            };
        }
        if (trxPeriod === "wow") {
            return {
                value: comparisonData.wow.current.transactions,
                label: `Transaksi ${comparisonData.wow.current.short_label}`,
                previousValue: comparisonData.wow.previous.transactions,
                previousLabel: comparisonData.wow.previous.short_label,
                growth: comparisonData.wow.growth.transactions_pct,
            };
        }
        if (trxPeriod === "yoy") {
            return {
                value: comparisonData.yoy.current.transactions,
                label: `Transaksi Thn ${comparisonData.yoy.current.short_label}`,
                previousValue: comparisonData.yoy.previous.transactions,
                previousLabel: comparisonData.yoy.previous.short_label,
                growth: comparisonData.yoy.growth.transactions_pct,
            };
        }
        return {
            value: comparisonData.mom.current.transactions,
            label: `Transaksi ${comparisonData.mom.current.short_label}`,
            previousValue: comparisonData.mom.previous.transactions,
            previousLabel: comparisonData.mom.previous.short_label,
            growth: comparisonData.mom.growth.transactions_pct,
        };
    })();

    const atvCard = (() => {
        if (!comparisonData) {
            const chg = calculatePercentageChange(avgTransactionValue.this_month, avgTransactionValue.last_month);
            return {
                value: avgTransactionValue.this_month,
                label: "Rata-rata Nilai Transaksi (ATV)",
                previousValue: avgTransactionValue.last_month,
                previousLabel: "lalu",
                growth: chg.percentage ?? 0,
            };
        }
        if (atvPeriod === "wow") {
            return {
                value: comparisonData.wow.current.avg_basket,
                label: `ATV ${comparisonData.wow.current.short_label}`,
                previousValue: comparisonData.wow.previous.avg_basket,
                previousLabel: comparisonData.wow.previous.short_label,
                growth: comparisonData.wow.growth.avg_basket_pct ?? 0,
            };
        }
        if (atvPeriod === "yoy") {
            return {
                value: comparisonData.yoy.current.avg_basket,
                label: `ATV Thn ${comparisonData.yoy.current.short_label}`,
                previousValue: comparisonData.yoy.previous.avg_basket,
                previousLabel: comparisonData.yoy.previous.short_label,
                growth: comparisonData.yoy.growth.avg_basket_pct ?? 0,
            };
        }
        return {
            value: comparisonData.mom.current.avg_basket,
            label: `ATV ${comparisonData.mom.current.short_label}`,
            previousValue: comparisonData.mom.previous.avg_basket,
            previousLabel: comparisonData.mom.previous.short_label,
            growth: comparisonData.mom.growth.avg_basket_pct ?? 0,
        };
    })();

    if (loading) {
        return (
            <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 space-y-2.5"
                        >
                            <div className="flex justify-between items-center">
                                <Skeleton className="h-3.5 w-24" />
                                <Skeleton className="h-7 w-7 rounded" />
                            </div>
                            <Skeleton className="h-7 w-32" />
                            <Skeleton className="h-3.5 w-44" />
                        </div>
                    ))}
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-slate-200 dark:border-slate-800">
                    <Skeleton className="h-4 w-full" />
                </div>
            </div>
        );
    }

    return (
        <section aria-label="Ringkasan Indikator Utama" className="space-y-3">
            {/* 4 Primary Hero Cards (Anti-Slop: Grounded cards, zero endless loops, crisp typography, no fake blur orbs) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {/* 1. Today's Real-time Sales */}
                <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Penjualan Hari Ini
                            </span>
                        </div>
                        <div className="h-8 w-8 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center border border-emerald-200/60 dark:border-emerald-800/60">
                            <Activity className="h-4 w-4" />
                        </div>
                    </div>

                    <div className="mt-2.5">
                        <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {formatRupiah(todaySales.total_sales_today)}
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                            <span className="font-medium">
                                {todaySales.total_transactions_today} transaksi checkout
                            </span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                {todaySales.breakdown?.length || 0} kasir aktif
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. Total Sales with Independent [WoW | MoM | YoY] Switcher */}
                <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                {salesCard.label}
                            </span>
                            {comparisonData && renderPillSwitcher(salesPeriod, setSalesPeriod)}
                        </div>

                        <div className="mt-2.5">
                            <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                {formatRupiah(salesCard.value)}
                            </div>
                        </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                        <div className="flex items-center gap-1.5">
                            {renderGrowthBadge(salesCard.growth)}
                            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                                vs {salesCard.previousLabel} ({formatCompactRupiah(salesCard.previousValue)})
                            </span>
                        </div>
                        <div className="h-6 w-6 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                            <CircleDollarSign className="h-3.5 w-3.5" />
                        </div>
                    </div>
                </div>

                {/* 3. Total Transactions with Independent [WoW | MoM | YoY] Switcher */}
                <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                {trxCard.label}
                            </span>
                            {comparisonData && renderPillSwitcher(trxPeriod, setTrxPeriod)}
                        </div>

                        <div className="mt-2.5">
                            <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                {(trxCard.value || 0).toLocaleString("id-ID")}{" "}
                                <span className="text-sm font-normal text-slate-500">
                                    struk
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                        <div className="flex items-center gap-1.5">
                            {renderGrowthBadge(trxCard.growth)}
                            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                                vs {trxCard.previousLabel} ({trxCard.previousValue.toLocaleString("id-ID")} struk)
                            </span>
                        </div>
                        <div className="h-6 w-6 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                            <ShoppingBag className="h-3.5 w-3.5" />
                        </div>
                    </div>
                </div>

                {/* 4. Average Transaction Value (AOV) with Independent [WoW | MoM | YoY] Switcher */}
                <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                {atvCard.label}
                            </span>
                            {comparisonData && renderPillSwitcher(atvPeriod, setAtvPeriod)}
                        </div>

                        <div className="mt-2.5">
                            <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                {formatRupiah(atvCard.value)}
                            </div>
                        </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                        <div className="flex items-center gap-1.5">
                            {renderGrowthBadge(atvCard.growth)}
                            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                                vs {atvCard.previousLabel} ({formatCompactRupiah(atvCard.previousValue)})
                            </span>
                        </div>
                        <div className="h-6 w-6 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                            <Receipt className="h-3.5 w-3.5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Secondary Status Bar: Clear Operational Context (No Slop / No Fluff) */}
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3 border border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-slate-500" />
                        <span className="text-slate-600 dark:text-slate-400">Total Katalog:</span>
                        <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                            {productCount.total_product.toLocaleString("id-ID")} produk
                        </strong>
                        {productCount.new_product > 0 && (
                            <span className="text-blue-700 dark:text-blue-300 text-[11px] font-medium">
                                (+{productCount.new_product} baru bulan ini)
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-slate-500" />
                        <span className="text-slate-600 dark:text-slate-400">Mitra Supplier:</span>
                        <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                            {supplierCount.total_supplier.toLocaleString("id-ID")} vendor
                        </strong>
                        {supplierCount.new_supplier > 0 && (
                            <span className="text-slate-600 dark:text-slate-400 text-[11px]">
                                (+{supplierCount.new_supplier} baru)
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-slate-500" />
                        <span className="text-slate-600 dark:text-slate-400">Kasir Aktif:</span>
                        <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                            {todaySales.breakdown?.length || 0} kasir mencatat transaksi
                        </strong>
                    </div>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 ml-auto">
                    Data tersinkronisasi dengan database kasir
                </div>
            </div>
        </section>
    );
}
