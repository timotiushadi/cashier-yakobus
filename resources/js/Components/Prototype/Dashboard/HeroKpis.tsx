import { Skeleton } from "@/Components/ui/skeleton";
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    CircleDollarSign,
    Package,
    Receipt,
    ShoppingBag,
    Store,
    Users,
} from "lucide-react";
import React from "react";
import {
    AverageTransactionValueData,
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
}

export default function HeroKpis({
    loading,
    totalSales,
    todaySales,
    totalTransactions,
    avgTransactionValue,
    productCount,
    supplierCount,
}: HeroKpisProps) {
    const salesChange = calculatePercentageChange(
        totalSales.this_month,
        totalSales.last_month
    );
    const trxChange = calculatePercentageChange(
        totalTransactions.this_month,
        totalTransactions.last_month
    );
    const avgChange = calculatePercentageChange(
        avgTransactionValue.this_month,
        avgTransactionValue.last_month
    );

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

                {/* 2. Total Monthly Sales */}
                <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Pendapatan Bulan Ini
                        </span>
                        <div className="h-8 w-8 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center border border-blue-200/60 dark:border-blue-800/60">
                            <CircleDollarSign className="h-4 w-4" />
                        </div>
                    </div>

                    <div className="mt-2.5">
                        <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {formatRupiah(totalSales.this_month)}
                        </div>

                        <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                            {salesChange.hasComparison ? (
                                <div className="flex items-center gap-1.5">
                                    <span
                                        className={`inline-flex items-center text-[11px] font-bold px-1.5 py-0.2 rounded ${
                                            salesChange.isUp
                                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60"
                                                : salesChange.isDown
                                                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60"
                                                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                        }`}
                                    >
                                        {salesChange.isUp ? (
                                            <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                                        ) : salesChange.isDown ? (
                                            <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                                        ) : null}
                                        {salesChange.formatted}
                                    </span>
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                                        vs lalu ({formatCompactRupiah(totalSales.last_month)})
                                    </span>
                                </div>
                            ) : (
                                <span className="text-slate-500 text-[11px]">
                                    {salesChange.formatted}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* 3. Total Monthly Transactions */}
                <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Total Transaksi Bulan Ini
                        </span>
                        <div className="h-8 w-8 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center border border-indigo-200/60 dark:border-indigo-800/60">
                            <ShoppingBag className="h-4 w-4" />
                        </div>
                    </div>

                    <div className="mt-2.5">
                        <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {(totalTransactions.this_month || 0).toLocaleString("id-ID")}{" "}
                            <span className="text-sm font-normal text-slate-500">
                                trx
                            </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                            {trxChange.hasComparison ? (
                                <div className="flex items-center gap-1.5">
                                    <span
                                        className={`inline-flex items-center text-[11px] font-bold px-1.5 py-0.2 rounded ${
                                            trxChange.isUp
                                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60"
                                                : trxChange.isDown
                                                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60"
                                                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                        }`}
                                    >
                                        {trxChange.isUp ? (
                                            <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                                        ) : trxChange.isDown ? (
                                            <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                                        ) : null}
                                        {trxChange.formatted}
                                    </span>
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                                        vs lalu ({totalTransactions.last_month.toLocaleString("id-ID")} trx)
                                    </span>
                                </div>
                            ) : (
                                <span className="text-slate-500 text-[11px]">
                                    {trxChange.formatted}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. Average Transaction Value (AOV) */}
                <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Rata-rata Nilai Transaksi (AOV)
                        </span>
                        <div className="h-8 w-8 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center border border-amber-200/60 dark:border-amber-800/60">
                            <Receipt className="h-4 w-4" />
                        </div>
                    </div>

                    <div className="mt-2.5">
                        <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {formatRupiah(avgTransactionValue.this_month)}
                        </div>

                        <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                            {avgChange.hasComparison ? (
                                <div className="flex items-center gap-1.5">
                                    <span
                                        className={`inline-flex items-center text-[11px] font-bold px-1.5 py-0.2 rounded ${
                                            avgChange.isUp
                                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60"
                                                : avgChange.isDown
                                                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60"
                                                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                        }`}
                                    >
                                        {avgChange.isUp ? (
                                            <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                                        ) : avgChange.isDown ? (
                                            <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                                        ) : null}
                                        {avgChange.formatted}
                                    </span>
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                                        vs lalu ({formatCompactRupiah(avgTransactionValue.last_month)})
                                    </span>
                                </div>
                            ) : (
                                <span className="text-slate-500 text-[11px]">
                                    {avgChange.formatted}
                                </span>
                            )}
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
