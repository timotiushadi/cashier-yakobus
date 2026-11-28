import { Badge } from "@/Components/ui/badge";
import { Skeleton } from "@/Components/ui/skeleton";
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    Coins,
    DollarSign,
    Handshake,
    HelpCircle,
    Info,
    PackageCheck,
    RotateCcw,
    ShieldAlert,
    Store,
    TrendingUp,
    Users,
} from "lucide-react";
import React, { useState } from "react";
import {
    ComparisonMetricsResponse,
    ConsignmentFinancialResponse,
    ConsignmentOperationalResponse,
    ConsignmentVendorItem,
    VendorCycleStatusResponse,
} from "./types";
import { formatCompactRupiah, formatRupiah } from "./utils";

interface ConsignmentAnalyticsSectionProps {
    loading: boolean;
    financial: ConsignmentFinancialResponse | null;
    operational: ConsignmentOperationalResponse | null;
    vendorCycle: VendorCycleStatusResponse | null;
    vendorLeaderboard: ConsignmentVendorItem[];
    comparisonData?: ComparisonMetricsResponse | null;
}

export default function ConsignmentAnalyticsSection({
    loading,
    financial,
    operational,
    vendorCycle,
    vendorLeaderboard,
    comparisonData,
}: ConsignmentAnalyticsSectionProps) {
    // Toggle view between "Bulan Ini" and "Semua Siklus / Akumulasi"
    const [period, setPeriod] = useState<"this_month" | "all_time">("this_month");

    // Independent period selection for cards
    const [charityPeriod, setCharityPeriod] = useState<"wow" | "mom" | "yoy">("wow");
    const [vendorPeriod, setVendorPeriod] = useState<"wow" | "mom">("wow");
    const [stPeriod, setStPeriod] = useState<"wow" | "mom">("wow");

    function renderPillSwitcher<T extends string>(
        current: T,
        onChange: (val: T) => void,
        options: readonly T[]
    ) {
        return (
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
    }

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
                ) : null}
                {isUp ? `+${pct}%` : `${pct}%`}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                    <Skeleton className="h-6 w-72" />
                    <Skeleton className="h-4 w-96" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Skeleton className="h-28 w-full rounded-lg" />
                        <Skeleton className="h-28 w-full rounded-lg" />
                        <Skeleton className="h-28 w-full rounded-lg" />
                    </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Skeleton className="h-64 w-full rounded-lg" />
                    <Skeleton className="h-64 w-full rounded-lg" />
                </div>
            </div>
        );
    }

    // Selected period financial data
    const activeFinancial =
        period === "this_month"
            ? financial?.this_month ?? { gross_sales: 0, charity_cut: 0, vendor_payable: 0 }
            : financial?.all_time ?? { gross_sales: 0, charity_cut: 0, vendor_payable: 0 };

    // Operational numbers
    const depositedUnits =
        period === "this_month"
            ? operational?.deposited_units.this_month ?? 0
            : operational?.deposited_units.all_time ?? 0;

    const soldUnits =
        period === "this_month"
            ? operational?.sold_units.this_month ?? 0
            : operational?.sold_units.all_time ?? 0;

    const sellThroughRate =
        period === "this_month"
            ? operational?.sell_through_rate.this_month ?? 0
            : operational?.sell_through_rate.all_time ?? 0;

    const avgCharityRate = financial?.avg_charity_rate ?? 10;

    // Dynamic calculations for cards with WoW/MoM/YoY switcher
    const charityCard = (() => {
        if (!comparisonData) {
            return {
                value: activeFinancial.charity_cut,
                label: "Hak Toko (Charity Cut)",
                previousValue: financial?.last_month.charity_cut ?? 0,
                previousLabel: "lalu",
                growth: financial?.growth.charity_cut_pct ?? 0,
            };
        }
        if (charityPeriod === "wow") {
            return {
                value: comparisonData.wow.current.charity_cut,
                label: `Hak Toko (${comparisonData.wow.current.short_label})`,
                previousValue: comparisonData.wow.previous.charity_cut,
                previousLabel: comparisonData.wow.previous.short_label,
                growth: comparisonData.wow.growth.charity_cut_pct,
            };
        }
        if (charityPeriod === "yoy") {
            return {
                value: comparisonData.yoy.current.charity_cut,
                label: `Hak Toko Thn ${comparisonData.yoy.current.short_label}`,
                previousValue: comparisonData.yoy.previous.charity_cut,
                previousLabel: comparisonData.yoy.previous.short_label,
                growth: comparisonData.yoy.growth.charity_cut_pct,
            };
        }
        return {
            value: comparisonData.mom.current.charity_cut,
            label: `Hak Toko (${comparisonData.mom.current.short_label})`,
            previousValue: comparisonData.mom.previous.charity_cut,
            previousLabel: comparisonData.mom.previous.short_label,
            growth: comparisonData.mom.growth.charity_cut_pct,
        };
    })();

    const vendorCard = (() => {
        if (!comparisonData) {
            return {
                value: activeFinancial.vendor_payable,
                label: "Hak Vendor (Payable)",
                previousValue: financial?.last_month.vendor_payable ?? 0,
                previousLabel: "lalu",
                growth: financial?.growth.vendor_payable_pct ?? 0,
            };
        }
        if (vendorPeriod === "wow") {
            return {
                value: comparisonData.wow.current.vendor_payable,
                label: `Hak Vendor (${comparisonData.wow.current.short_label})`,
                previousValue: comparisonData.wow.previous.vendor_payable,
                previousLabel: comparisonData.wow.previous.short_label,
                growth: comparisonData.wow.growth.vendor_payable_pct ?? 0,
            };
        }
        return {
            value: comparisonData.mom.current.vendor_payable,
            label: `Hak Vendor (${comparisonData.mom.current.short_label})`,
            previousValue: comparisonData.mom.previous.vendor_payable,
            previousLabel: comparisonData.mom.previous.short_label,
            growth: comparisonData.mom.growth.vendor_payable_pct ?? 0,
        };
    })();

    const stCard = (() => {
        if (!comparisonData) {
            return {
                rate: sellThroughRate,
                label: period === "this_month" ? "Bulan Berjalan" : "Semua Siklus",
                deposited: depositedUnits,
                sold: soldUnits,
                previousRate: 0,
                previousLabel: "lalu",
                growth: 0,
            };
        }
        if (stPeriod === "wow") {
            return {
                rate: comparisonData.wow.current.sell_through_rate ?? sellThroughRate,
                label: `Siklus ${comparisonData.wow.current.short_label}`,
                deposited: comparisonData.wow.current.deposited ?? depositedUnits,
                sold: comparisonData.wow.current.sold ?? soldUnits,
                previousRate: comparisonData.wow.previous.sell_through_rate ?? 0,
                previousLabel: comparisonData.wow.previous.short_label,
                growth: comparisonData.wow.growth.sell_through_pct ?? 0,
            };
        }
        return {
            rate: comparisonData.mom.current.sell_through_rate ?? sellThroughRate,
            label: `Bulan ${comparisonData.mom.current.short_label}`,
            deposited: comparisonData.mom.current.deposited ?? depositedUnits,
            sold: comparisonData.mom.current.sold ?? soldUnits,
            previousRate: comparisonData.mom.previous.sell_through_rate ?? 0,
            previousLabel: comparisonData.mom.previous.short_label,
            growth: comparisonData.mom.growth.sell_through_pct ?? 0,
        };
    })();

    return (
        <section aria-label="Analisis Titip Jual & Konsinyasi" className="space-y-4">
            {/* Header Box & Control Switcher */}
            <div className="bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                                <Handshake className="h-4 w-4" />
                            </span>
                            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                Rekapitulasi & Kinerja Titip Jual (Konsinyasi)
                            </h2>
                            <Badge
                                variant="outline"
                                className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 font-normal text-xs"
                            >
                                Rata-rata Charity Cut: {avgCharityRate}%
                            </Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                            Distribusi real-time antara hak bagi hasil pengelola (Charity Cut), kewajiban bayar vendor, serta rasio keterjualan barang titipan.
                        </p>
                    </div>

                    {/* Period Switcher Button Group */}
                    <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 self-start md:self-auto text-xs">
                        <button
                            type="button"
                            onClick={() => setPeriod("this_month")}
                            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                                period === "this_month"
                                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                            }`}
                        >
                            Bulan Berjalan
                        </button>
                        <button
                            type="button"
                            onClick={() => setPeriod("all_time")}
                            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                                period === "all_time"
                                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                            }`}
                        >
                            Akumulasi Semua Siklus
                        </button>
                    </div>
                </div>

                {/* 3 Main Consignment Financial Cards with Individual Switchers */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
                    {/* Card 1: Hak Pengelola / Charity Cut with [WoW | MoM | YoY] */}
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 rounded-lg p-4 border border-emerald-200/80 dark:border-emerald-800/60 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                                    <Coins className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                    {charityCard.label}
                                </span>
                                {comparisonData && renderPillSwitcher(charityPeriod, (val) => setCharityPeriod(val), ["wow", "mom", "yoy"] as const)}
                            </div>
                            <div className="mt-2.5">
                                <div className="text-2xl font-bold tracking-tight text-emerald-950 dark:text-emerald-100">
                                    {formatRupiah(charityCard.value)}
                                </div>
                            </div>
                        </div>

                        <div className="mt-2 text-xs text-emerald-700 dark:text-emerald-300/80 border-t border-emerald-200/60 dark:border-emerald-800/40 pt-2 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                {renderGrowthBadge(charityCard.growth)}
                                <span className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                                    vs {charityCard.previousLabel} ({formatCompactRupiah(charityCard.previousValue)})
                                </span>
                            </div>
                            <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                                ~{avgCharityRate}%
                            </span>
                        </div>
                    </div>

                    {/* Card 2: Kewajiban Bayar ke Vendor (Payable to Vendor) with [WoW | MoM] */}
                    <div className="bg-blue-50/50 dark:bg-blue-950/20 rounded-lg p-4 border border-blue-200/80 dark:border-blue-800/60 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                                    <DollarSign className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                    {vendorCard.label}
                                </span>
                                {comparisonData && renderPillSwitcher(vendorPeriod, (val) => setVendorPeriod(val), ["wow", "mom"] as const)}
                            </div>
                            <div className="mt-2.5">
                                <div className="text-2xl font-bold tracking-tight text-blue-950 dark:text-blue-100">
                                    {formatRupiah(vendorCard.value)}
                                </div>
                            </div>
                        </div>

                        <div className="mt-2 text-xs text-blue-700 dark:text-blue-300/80 border-t border-blue-200/60 dark:border-blue-800/40 pt-2 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                {renderGrowthBadge(vendorCard.growth)}
                                <span className="text-[11px] text-blue-800/80 dark:text-blue-300/80">
                                    vs {vendorCard.previousLabel} ({formatCompactRupiah(vendorCard.previousValue)})
                                </span>
                            </div>
                            <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200">
                                ~{(100 - avgCharityRate).toFixed(0)}%
                            </span>
                        </div>
                    </div>

                    {/* Card 3: Total Omset Kotor Penjualan Konsinyasi */}
                    <div className="bg-slate-50 dark:bg-slate-800/40 rounded-lg p-4 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                    <TrendingUp className="h-3.5 w-3.5 text-slate-600 dark:text-slate-400" />
                                    Total Omset Kotor Konsinyasi
                                </span>
                                <span className="text-[11px] text-slate-500 font-mono">100% Bruto</span>
                            </div>
                            <div className="mt-2.5">
                                <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                    {formatRupiah(activeFinancial.gross_sales)}
                                </div>
                            </div>
                        </div>

                        <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200/60 dark:border-slate-700 pt-2 flex justify-between">
                            <span>Akumulasi barang terjual</span>
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                {soldUnits.toLocaleString("id-ID")} unit
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Middle Grid: Operational Sell-Through & Vendor Cycle Status */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: Operational Sell-Through & Physical Inventory Health (7 cols) with [WoW | MoM] */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <PackageCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                Rasio Keterjualan &amp; Arus Barang Titipan
                            </h3>
                            {comparisonData && renderPillSwitcher(stPeriod, (val) => setStPeriod(val), ["wow", "mom"] as const)}
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                            Efektivitas penyerapan barang titipan pada {stCard.label}.
                        </p>

                        {/* Visual Progress Bar */}
                        <div className="mt-3">
                            <div className="flex items-center justify-between text-xs mb-1">
                                <span className="font-bold text-slate-900 dark:text-slate-100">
                                    {stCard.rate}% Terjual
                                </span>
                                <div className="flex items-center gap-1.5">
                                    {renderGrowthBadge(stCard.growth)}
                                    <span className="text-[11px] text-slate-500">
                                        vs {stCard.previousLabel} ({stCard.previousRate}%)
                                    </span>
                                </div>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden flex">
                                <div
                                    className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(stCard.rate, 100)}%` }}
                                    title={`Terjual: ${stCard.rate}%`}
                                />
                            </div>
                            <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
                                <span>0%</span>
                                <span>Target Sehat &gt; 50%</span>
                                <span>100% Habis</span>
                            </div>
                        </div>

                        {/* Quantitative Breakdown Grid */}
                        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                            <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                                <div className="text-[11px] font-medium text-slate-500">Setor Awal Titipan</div>
                                <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                                    {stCard.deposited.toLocaleString("id-ID")}
                                </div>
                                <div className="text-[10px] text-slate-400">unit masuk</div>
                            </div>
                            <div className="p-2.5 rounded bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
                                <div className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">Barang Terjual</div>
                                <div className="text-base font-bold text-indigo-900 dark:text-indigo-100 mt-0.5">
                                    {stCard.sold.toLocaleString("id-ID")}
                                </div>
                                <div className="text-[10px] text-indigo-600/80 dark:text-indigo-400">unit kasir</div>
                            </div>
                            <div className="p-2.5 rounded bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50">
                                <div className="text-[11px] font-medium text-amber-700 dark:text-amber-300">Sisa / Diretur</div>
                                <div className="text-base font-bold text-amber-900 dark:text-amber-100 mt-0.5">
                                    {operational?.returned_units.toLocaleString("id-ID") ?? 0}
                                </div>
                                <div className="text-[10px] text-amber-600/80 dark:text-amber-400">unit kembali</div>
                            </div>
                        </div>
                    </div>

                    {/* Stock Alert Quick Flags */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                            <span className="text-slate-600 dark:text-slate-400">Stok Kritis / Menipis (&le; 5):</span>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {operational?.stock_alerts.low_stock_count ?? 0} produk
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-rose-500" />
                            <span className="text-slate-600 dark:text-slate-400">Habis Terjual (Sold Out):</span>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {operational?.stock_alerts.sold_out_count ?? 0} produk
                            </span>
                        </div>
                    </div>
                </div>

                {/* Right: Vendor Cycle Progress & Reconciliation Audit (5 cols) */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-lg p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <RotateCcw className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                                Status Siklus & Audit Fisik Vendor
                            </h3>
                            <Badge variant="outline" className="text-xs">
                                {vendorCycle?.total_vendors ?? 0} Mitra Aktif
                            </Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                            Monitoring tahap penutupan siklus dan rekonsiliasi pengembalian barang hari ini.
                        </p>

                        {/* Vendor Lock Phase Distribution */}
                        <div className="space-y-2 mt-3.5">
                            <div className="flex items-center justify-between text-xs p-2 rounded bg-slate-50 dark:bg-slate-800/50">
                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                    <span className="font-medium text-slate-700 dark:text-slate-300">
                                        Aktif Berjualan (Normal)
                                    </span>
                                </div>
                                <span className="font-bold text-slate-900 dark:text-slate-100">
                                    {vendorCycle?.active_selling ?? 0} vendor
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-xs p-2 rounded bg-amber-50/60 dark:bg-amber-950/20">
                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
                                    <span className="font-medium text-amber-800 dark:text-amber-300">
                                        Sedang Dihitung Fisik (Counting)
                                    </span>
                                </div>
                                <span className="font-bold text-amber-900 dark:text-amber-200">
                                    {vendorCycle?.counting ?? 0} vendor
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-xs p-2 rounded bg-blue-50/60 dark:bg-blue-950/20">
                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                                    <span className="font-medium text-blue-800 dark:text-blue-300">
                                        Rekap Selesai &amp; Diserahkan (Submitted)
                                    </span>
                                </div>
                                <span className="font-bold text-blue-900 dark:text-blue-200">
                                    {vendorCycle?.submitted ?? 0} vendor
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Audit Selisih Fisik Info */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-600 dark:text-slate-400 font-medium">
                                Audit Akurasi Fisik vs Kasir:
                            </span>
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                                {operational?.variance.accuracy_rate ?? 100}% Sesuai (SAMA)
                            </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                            <span>Total Selisih Nominal (Variance):</span>
                            <span className="font-mono text-slate-700 dark:text-slate-300">
                                {formatRupiah(operational?.variance.total_variance_amount ?? 0)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Leaderboard: Top 10 Consignment Vendors with Financial Splits */}
            <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <Store className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                            10 Mitra Vendor Konsinyasi Teratas (Berdasarkan Nilai Penjualan)
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Rincian pembagian omset kotor menjadi Hak Toko (Charity Cut) dan Hak Vendor yang siap ditransfer.
                        </p>
                    </div>
                    <Badge variant="outline" className="text-xs self-start sm:self-auto font-normal">
                        Top 10 Kontributor
                    </Badge>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th scope="col" className="py-2.5 px-4 font-semibold w-12 text-center">
                                    #
                                </th>
                                <th scope="col" className="py-2.5 px-4 font-semibold">
                                    Nama Mitra Vendor
                                </th>
                                <th scope="col" className="py-2.5 px-4 font-semibold text-center w-24">
                                    Charity Rate
                                </th>
                                <th scope="col" className="py-2.5 px-4 font-semibold text-right w-24">
                                    Terjual
                                </th>
                                <th scope="col" className="py-2.5 px-4 font-semibold text-right">
                                    Omset Kotor (Bruto)
                                </th>
                                <th scope="col" className="py-2.5 px-4 font-semibold text-right text-emerald-700 dark:text-emerald-300">
                                    Hak Toko (Charity)
                                </th>
                                <th scope="col" className="py-2.5 px-4 font-semibold text-right text-blue-700 dark:text-blue-300">
                                    Hak Vendor (Payable)
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {vendorLeaderboard && vendorLeaderboard.length > 0 ? (
                                vendorLeaderboard.map((vendor, idx) => (
                                    <tr
                                        key={vendor.supplier_id}
                                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                                    >
                                        <td className="py-2.5 px-4 font-mono text-center text-slate-500">
                                            {idx + 1}
                                        </td>
                                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                                            <div className="flex items-center gap-1.5">
                                                <span>{vendor.supplier_name}</span>
                                                <span className="text-[10px] font-mono text-slate-400">
                                                    (#{vendor.supplier_id})
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-2.5 px-4 text-center font-mono">
                                            <span className="px-1.5 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                                {vendor.charity_rate}%
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-4 text-right font-medium text-slate-700 dark:text-slate-300">
                                            {vendor.units_sold.toLocaleString("id-ID")} unit
                                        </td>
                                        <td className="py-2.5 px-4 text-right font-semibold text-slate-900 dark:text-slate-100">
                                            {formatRupiah(vendor.gross_sales)}
                                        </td>
                                        <td className="py-2.5 px-4 text-right font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50/20 dark:bg-emerald-950/10">
                                            {formatRupiah(vendor.charity_cut)}
                                        </td>
                                        <td className="py-2.5 px-4 text-right font-semibold text-blue-700 dark:text-blue-300 bg-blue-50/20 dark:bg-blue-950/10">
                                            {formatRupiah(vendor.vendor_payable)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="py-8 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Belum ada data transaksi vendor pada periode ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
