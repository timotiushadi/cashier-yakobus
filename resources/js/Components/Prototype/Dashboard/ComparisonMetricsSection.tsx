import { Badge } from "@/Components/ui/badge";
import { Skeleton } from "@/Components/ui/skeleton";
import {
    ArrowDownRight,
    ArrowUpRight,
    BarChart2,
    Calendar,
    Coins,
    DollarSign,
    GitCompare,
    Minus,
    Receipt,
    ShoppingBag,
    TrendingUp,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { ComparisonMetricsResponse, ComparisonPoint } from "./types";
import { formatCompactRupiah, formatRupiah } from "./utils";

interface ComparisonMetricsSectionProps {
    loading: boolean;
    data: ComparisonMetricsResponse | null;
}

export default function ComparisonMetricsSection({
    loading,
    data,
}: ComparisonMetricsSectionProps) {
    // Mode switcher: "wow" | "mom" | "yoy"
    const [mode, setMode] = useState<"wow" | "mom" | "yoy">("wow");

    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-6 w-64" />
                    <Skeleton className="h-8 w-48 rounded-lg" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-24 w-full rounded-lg" />
                    ))}
                </div>
                <Skeleton className="h-64 w-full rounded-lg" />
            </div>
        );
    }

    if (!data) return null;

    // Helper to render growth indicator badge
    const renderGrowthBadge = (pct: number | undefined) => {
        if (pct === undefined || pct === null) return null;
        const isUp = pct > 0;
        const isDown = pct < 0;
        const isNeutral = pct === 0;

        return (
            <span
                className={`inline-flex items-center text-xs font-bold px-1.5 py-0.5 rounded ${
                    isUp
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60"
                        : isDown
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                }`}
            >
                {isUp ? (
                    <ArrowUpRight className="h-3 w-3 mr-0.5" />
                ) : isDown ? (
                    <ArrowDownRight className="h-3 w-3 mr-0.5" />
                ) : (
                    <Minus className="h-3 w-3 mr-0.5" />
                )}
                {isUp ? `+${pct}%` : `${pct}%`}
            </span>
        );
    };

    // Get active perspective details
    const activeDetails = () => {
        if (mode === "wow") {
            const { current, previous, growth } = data.wow;
            return {
                title: "Perbandingan Mingguan (Week-over-Week)",
                subtitle: `Membandingkan siklus penjualan akhir pekan berjalan (${current.label}) dengan siklus sebelumnya (${previous.label}).`,
                currentLabel: current.label,
                previousLabel: previous.label,
                salesCurrent: current.sales,
                salesPrevious: previous.sales,
                salesGrowth: growth.sales_pct,
                trxCurrent: current.transactions,
                trxPrevious: previous.transactions,
                trxGrowth: growth.transactions_pct,
                basketCurrent: current.avg_basket,
                basketPrevious: previous.avg_basket,
                basketGrowth: growth.avg_basket_pct,
                charityCurrent: current.charity_cut,
                charityPrevious: previous.charity_cut,
                charityGrowth: growth.charity_cut_pct,
                history: data.wow.history,
            };
        } else if (mode === "mom") {
            const { current, previous, growth } = data.mom;
            return {
                title: "Perbandingan Bulanan (Month-over-Month)",
                subtitle: `Membandingkan performa penjualan bulan ${current.label} dengan bulan ${previous.label}.`,
                currentLabel: current.label,
                previousLabel: previous.label,
                salesCurrent: current.sales,
                salesPrevious: previous.sales,
                salesGrowth: growth.sales_pct,
                trxCurrent: current.transactions,
                trxPrevious: previous.transactions,
                trxGrowth: growth.transactions_pct,
                basketCurrent: current.avg_basket,
                basketPrevious: previous.avg_basket,
                basketGrowth: growth.avg_basket_pct,
                charityCurrent: current.charity_cut,
                charityPrevious: previous.charity_cut,
                charityGrowth: growth.charity_cut_pct,
                history: data.mom.history,
            };
        } else {
            const { current_year, last_year, current_total, last_total, current_transactions, last_transactions, growth } = data.yoy;
            return {
                title: "Perbandingan Tahunan (Year-over-Year)",
                subtitle: `Membandingkan akumulasi tahun ${current_year} terhadap tahun sebelumnya (${last_year}).`,
                currentLabel: `Tahun ${current_year}`,
                previousLabel: `Tahun ${last_year}`,
                salesCurrent: current_total,
                salesPrevious: last_total,
                salesGrowth: growth.sales_pct,
                trxCurrent: current_transactions,
                trxPrevious: last_transactions,
                trxGrowth: growth.transactions_pct,
                basketCurrent: current_transactions > 0 ? Math.round(current_total / current_transactions) : 0,
                basketPrevious: last_transactions > 0 ? Math.round(last_total / last_transactions) : 0,
                basketGrowth: 0,
                charityCurrent: Math.round(current_total * 0.1),
                charityPrevious: Math.round(last_total * 0.1),
                charityGrowth: growth.sales_pct,
                history: [],
            };
        }
    };

    const details = activeDetails();

    return (
        <section aria-label="Analisis Perbandingan Multi-Dimensi" className="bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            {/* Header & Mode Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                            <GitCompare className="h-4 w-4" />
                        </span>
                        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                            {details.title}
                        </h2>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {details.subtitle}
                    </p>
                </div>

                {/* Switcher Tab Group: WoW / MoM / YoY */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 self-start sm:self-auto text-xs font-medium">
                    <button
                        type="button"
                        onClick={() => setMode("wow")}
                        className={`px-3 py-1.5 rounded-md transition-colors ${
                            mode === "wow"
                                ? "bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs font-semibold"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                        }`}
                    >
                        WoW (Mingguan)
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("mom")}
                        className={`px-3 py-1.5 rounded-md transition-colors ${
                            mode === "mom"
                                ? "bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs font-semibold"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                        }`}
                    >
                        MoM (Bulanan)
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("yoy")}
                        className={`px-3 py-1.5 rounded-md transition-colors ${
                            mode === "yoy"
                                ? "bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs font-semibold"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                        }`}
                    >
                        YoY (Tahunan)
                    </button>
                </div>
            </div>

            {/* 4 Delta Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {/* 1. Sales Delta */}
                <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-lg p-3.5 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <DollarSign className="h-3.5 w-3.5 text-slate-500" />
                            Total Penjualan
                        </span>
                        {renderGrowthBadge(details.salesGrowth)}
                    </div>
                    <div className="mt-2">
                        <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {formatRupiah(details.salesCurrent)}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                            <span>Sebelumnya:</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                {formatRupiah(details.salesPrevious)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. Transaction Count Delta */}
                <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-lg p-3.5 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <ShoppingBag className="h-3.5 w-3.5 text-slate-500" />
                            Volume Transaksi
                        </span>
                        {renderGrowthBadge(details.trxGrowth)}
                    </div>
                    <div className="mt-2">
                        <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {details.trxCurrent.toLocaleString("id-ID")} struk
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                            <span>Sebelumnya:</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                {details.trxPrevious.toLocaleString("id-ID")} struk
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. Average Basket Size (ATV) Delta */}
                <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-lg p-3.5 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Receipt className="h-3.5 w-3.5 text-slate-500" />
                            Rata-rata Struk (ATV)
                        </span>
                        {renderGrowthBadge(details.basketGrowth)}
                    </div>
                    <div className="mt-2">
                        <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {formatRupiah(details.basketCurrent)}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                            <span>Sebelumnya:</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                {formatRupiah(details.basketPrevious)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 4. Hak Toko / Charity Cut Delta */}
                <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-lg p-3.5 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Coins className="h-3.5 w-3.5 text-slate-500" />
                            Hak Toko (Charity)
                        </span>
                        {renderGrowthBadge(details.charityGrowth)}
                    </div>
                    <div className="mt-2">
                        <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            {formatRupiah(details.charityCurrent)}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                            <span>Sebelumnya:</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                {formatRupiah(details.charityPrevious)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Visual Chart Area */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <BarChart2 className="h-4 w-4 text-slate-500" />
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {mode === "wow"
                                ? "Tren Penjualan 8 Siklus Akhir Pekan Terakhir"
                                : mode === "mom"
                                ? "Tren Penjualan Bulanan (8 Bulan Terakhir)"
                                : "Perbandingan Penjualan Bulanan (Tahun Ini vs Tahun Lalu)"}
                        </h4>
                    </div>
                    <span className="text-[11px] text-slate-500">
                        {mode === "yoy" ? "12 Bulan Kalender" : "Urutan Kronologis"}
                    </span>
                </div>

                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        {mode === "yoy" ? (
                            <BarChart
                                data={data.yoy.monthly_comparison}
                                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                                <YAxis
                                    tickFormatter={(val) => formatCompactRupiah(val)}
                                    tick={{ fontSize: 11 }}
                                />
                                <Tooltip
                                    formatter={(value: any, name: any) => [
                                        formatRupiah(Number(value) || 0),
                                        name === "this_year" ? `Tahun ${data.yoy.current_year}` : `Tahun ${data.yoy.last_year}`,
                                    ]}
                                    labelFormatter={(label) => `Bulan ${label}`}
                                />
                                <Legend
                                    formatter={(value) =>
                                        value === "this_year"
                                            ? `Tahun ${data.yoy.current_year}`
                                            : `Tahun ${data.yoy.last_year}`
                                    }
                                />
                                <Bar dataKey="this_year" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="last_year" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        ) : (
                            <AreaChart
                                data={details.history}
                                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient id="colorSalesComp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                <XAxis dataKey="short_label" tick={{ fontSize: 11 }} />
                                <YAxis
                                    tickFormatter={(val) => formatCompactRupiah(val)}
                                    tick={{ fontSize: 11 }}
                                />
                                <Tooltip
                                    formatter={(value: any, name: any) => [
                                        formatRupiah(Number(value) || 0),
                                        name === "sales" ? "Total Penjualan" : "Hak Toko",
                                    ]}
                                    labelFormatter={(_, payload) => {
                                        if (payload && payload[0]) {
                                            return payload[0].payload.label;
                                        }
                                        return "";
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="sales"
                                    stroke="#8B5CF6"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorSalesComp)"
                                />
                            </AreaChart>
                        )}
                    </ResponsiveContainer>
                </div>
            </div>
        </section>
    );
}
