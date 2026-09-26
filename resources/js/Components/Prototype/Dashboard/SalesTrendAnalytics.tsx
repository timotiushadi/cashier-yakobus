import { Skeleton } from "@/Components/ui/skeleton";
import { BarChart3, LineChart as LineChartIcon, TrendingUp } from "lucide-react";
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
import {
    PaymentMethodMonthItem,
    SixMonthSalesPoint,
    YoYResponse,
} from "./types";
import { formatCompactRupiah, formatRupiah } from "./utils";

interface SalesTrendAnalyticsProps {
    loading: boolean;
    sixMonthSales: SixMonthSalesPoint[];
    paymentStatsRaw: Record<string, PaymentMethodMonthItem[]>;
    yoyData: YoYResponse | null;
}

export default function SalesTrendAnalytics({
    loading,
    sixMonthSales,
    paymentStatsRaw,
    yoyData,
}: SalesTrendAnalyticsProps) {
    const [viewMode, setViewMode] = useState<"sales" | "payment" | "yoy">(
        "sales"
    );

    // Calculate 6-month summary metrics
    const totalSixMonth = useMemo(() => {
        return sixMonthSales.reduce((sum, item) => sum + (item.total || 0), 0);
    }, [sixMonthSales]);

    const avgMonthly = useMemo(() => {
        if (!sixMonthSales.length) return 0;
        return totalSixMonth / sixMonthSales.length;
    }, [sixMonthSales, totalSixMonth]);

    const highestMonth = useMemo(() => {
        if (!sixMonthSales.length) return null;
        return [...sixMonthSales].sort((a, b) => b.total - a.total)[0];
    }, [sixMonthSales]);

    // Payment methods stacked bar chart data
    const paymentChartData = useMemo(() => {
        const months = sixMonthSales.map((item) => item.month);
        return months.map((month) => {
            const items = paymentStatsRaw[month] || [];
            const row: Record<string, any> = { month };
            row["Transfer via BCA"] = 0;
            row["Cash/Tunai"] = 0;
            row["QRIS"] = 0;

            items.forEach((it) => {
                if (row[it.payment_method] !== undefined) {
                    row[it.payment_method] = it.count || 0;
                }
            });

            return row;
        });
    }, [sixMonthSales, paymentStatsRaw]);

    // YoY Chart Data
    const yoyChartData = useMemo(() => {
        return yoyData?.months || [];
    }, [yoyData]);

    const yoyGrowthPct = useMemo(() => {
        if (!yoyData?.months?.length) return null;
        const totalThisYear = yoyData.months.reduce(
            (acc, m) => acc + (m.this_year || 0),
            0
        );
        const totalLastYear = yoyData.months.reduce(
            (acc, m) => acc + (m.last_year || 0),
            0
        );
        if (totalLastYear === 0) return null;
        return (((totalThisYear - totalLastYear) / totalLastYear) * 100).toFixed(
            1
        );
    }, [yoyData]);

    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-8 w-60 rounded" />
                </div>
                <Skeleton className="h-[270px] w-full rounded" />
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-lg p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            {/* Header & Controls: Charts with a Question (Anti-Slop principle) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                        {viewMode === "sales" &&
                            "Bagaimana Tren Omset Penjualan 6 Bulan Terakhir?"}
                        {viewMode === "payment" &&
                            "Bagaimana Komposisi Frekuensi Pembayaran per Bulan?"}
                        {viewMode === "yoy" &&
                            `Apakah Penjualan Tumbuh Dibanding Tahun Lalu? (${yoyData?.last_year ?? ""} vs ${yoyData?.current_year ?? ""})`}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {viewMode === "sales" &&
                            "Evaluasi stabilitas pendapatan bulanan untuk proyeksi arus kas operasional."}
                        {viewMode === "payment" &&
                            "Memantau pergeseran kebiasaan transaksi non-tunai (QRIS & BCA) terhadap tunai."}
                        {viewMode === "yoy" &&
                            "Perbandingan performa penjualan bulan demi bulan terhadap periode yang sama tahun lalu."}
                    </p>
                </div>

                {/* Switcher Button Group */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-md self-start sm:self-auto">
                    <button
                        onClick={() => setViewMode("sales")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                            viewMode === "sales"
                                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 font-medium"
                        }`}
                    >
                        <LineChartIcon className="h-3.5 w-3.5 text-blue-600" />
                        <span>Tren Omset</span>
                    </button>

                    <button
                        onClick={() => setViewMode("payment")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                            viewMode === "payment"
                                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 font-medium"
                        }`}
                    >
                        <BarChart3 className="h-3.5 w-3.5 text-indigo-600" />
                        <span>Metode Bayar</span>
                    </button>

                    <button
                        onClick={() => setViewMode("yoy")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                            viewMode === "yoy"
                                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 font-medium"
                        }`}
                    >
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                        <span>YoY Tahunan</span>
                    </button>
                </div>
            </div>

            {/* Quick Metrics Bar: Real Context Values */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 py-3">
                <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 block font-medium">
                        {viewMode === "yoy" ? "Pertumbuhan Akumulasi YoY" : "Total Omset (6 Bulan)"}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {viewMode === "yoy"
                            ? yoyGrowthPct
                                ? `${parseFloat(yoyGrowthPct) > 0 ? "+" : ""}${yoyGrowthPct}%`
                                : "N/A"
                            : formatCompactRupiah(totalSixMonth)}
                    </span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 block font-medium">
                        Rata-rata Penjualan / Bulan
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {formatCompactRupiah(avgMonthly)}
                    </span>
                </div>

                <div className="col-span-2 sm:col-span-1 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 block font-medium">
                        Puncak Tertinggi (6 Bulan)
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate block">
                        {highestMonth ? `${highestMonth.month} (${formatCompactRupiah(highestMonth.total)})` : "N/A"}
                    </span>
                </div>
            </div>

            {/* Chart Canvas Area */}
            <div className="h-[270px] w-full mt-2">
                {viewMode === "sales" && (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={sixMonthSales}
                            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient id="colorSalesSolid" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#1E40AF" stopOpacity={0.25} />
                                    <stop offset="95%" stopColor="#1E40AF" stopOpacity={0.0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#E2E8F0"
                                opacity={0.8}
                            />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#475569", fontSize: 11 }}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#475569", fontSize: 11 }}
                                tickFormatter={(val) => formatCompactRupiah(val)}
                                width={60}
                            />
                            <Tooltip
                                formatter={(val: number) => [formatRupiah(val), "Total Penjualan"]}
                                labelStyle={{ fontWeight: "bold", color: "#0F172A" }}
                                contentStyle={{
                                    backgroundColor: "#FFFFFF",
                                    borderRadius: "6px",
                                    border: "1px solid #CBD5E1",
                                    boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
                                    fontSize: "12px",
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="total"
                                stroke="#1E40AF"
                                strokeWidth={2.5}
                                fillOpacity={1}
                                fill="url(#colorSalesSolid)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                )}

                {viewMode === "payment" && (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={paymentChartData}
                            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#E2E8F0"
                                opacity={0.8}
                            />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#475569", fontSize: 11 }}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#475569", fontSize: 11 }}
                                width={40}
                            />
                            <Tooltip
                                formatter={(val: number, name: string) => [
                                    `${val.toLocaleString("id-ID")} transaksi`,
                                    name,
                                ]}
                                contentStyle={{
                                    backgroundColor: "#FFFFFF",
                                    borderRadius: "6px",
                                    border: "1px solid #CBD5E1",
                                    boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
                                    fontSize: "12px",
                                }}
                            />
                            <Legend
                                wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                            />
                            <Bar
                                dataKey="Transfer via BCA"
                                fill="#1D4ED8"
                                stackId="a"
                            />
                            <Bar
                                dataKey="Cash/Tunai"
                                fill="#6D28D9"
                                stackId="a"
                            />
                            <Bar
                                dataKey="QRIS"
                                fill="#B45309"
                                stackId="a"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                )}

                {viewMode === "yoy" && (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={yoyChartData}
                            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#E2E8F0"
                                opacity={0.8}
                            />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#475569", fontSize: 11 }}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "#475569", fontSize: 11 }}
                                tickFormatter={(val) => formatCompactRupiah(val)}
                                width={60}
                            />
                            <Tooltip
                                formatter={(val: number, name: string) => [
                                    formatRupiah(val),
                                    name === "this_year"
                                        ? `Tahun ${yoyData?.current_year ?? "Ini"}`
                                        : `Tahun ${yoyData?.last_year ?? "Lalu"}`,
                                ]}
                                contentStyle={{
                                    backgroundColor: "#FFFFFF",
                                    borderRadius: "6px",
                                    border: "1px solid #CBD5E1",
                                    boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
                                    fontSize: "12px",
                                }}
                            />
                            <Legend
                                wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                                formatter={(val) =>
                                    val === "this_year"
                                        ? `Tahun Ini (${yoyData?.current_year ?? ""})`
                                        : `Tahun Lalu (${yoyData?.last_year ?? ""})`
                                }
                            />
                            <Bar
                                dataKey="last_year"
                                fill="#94A3B8"
                            />
                            <Bar
                                dataKey="this_year"
                                fill="#1E40AF"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
