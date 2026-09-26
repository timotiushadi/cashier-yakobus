import { Avatar, AvatarFallback } from "@/Components/ui/avatar";
import { Skeleton } from "@/Components/ui/skeleton";
import { Clock, History, RefreshCw } from "lucide-react";
import React from "react";
import { LatestSalesResponse } from "./types";
import { formatRupiah } from "./utils";

interface RecentSalesSectionProps {
    loading: boolean;
    latestSales: LatestSalesResponse;
    onRefresh: () => void;
    isRefreshing: boolean;
}

export default function RecentSalesSection({
    loading,
    latestSales,
    onRefresh,
    isRefreshing,
}: RecentSalesSectionProps) {
    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-7 w-7 rounded" />
                </div>
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-12 w-full rounded" />
                    ))}
                </div>
            </div>
        );
    }

    const items = latestSales.latest_sales || [];

    return (
        <div className="bg-white dark:bg-slate-900 rounded-lg p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                    <div className="flex items-center gap-2">
                        <History className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                            Feed Transaksi Terakhir (Hari Ini)
                        </h2>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Log transaksi checkout kasir yang berhasil diproses hari ini
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {latestSales.today_sales || items.length} Transaksi Selesai
                    </span>
                    <button
                        onClick={onRefresh}
                        disabled={isRefreshing}
                        aria-label="Segarkan feed transaksi"
                        title="Segarkan feed transaksi"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                    >
                        <RefreshCw
                            className={`h-3.5 w-3.5 ${
                                isRefreshing ? "animate-spin text-blue-600" : ""
                            }`}
                        />
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="mt-3">
                {items.length === 0 ? (
                    <div className="py-8 text-center text-slate-500 space-y-1.5">
                        <div className="h-8 w-8 mx-auto rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <Clock className="h-4 w-4 text-slate-400" />
                        </div>
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Belum ada riwayat transaksi kasir hari ini.
                        </div>
                        <p className="text-[11px] text-slate-500">
                            Setiap struk penjualan yang dibayar akan langsung tampil di sini.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                        {items.map((item, idx) => {
                            const userName = item.user?.name || "Kasir";
                            const userInitials = userName
                                .split(" ")
                                .map((w) => w[0])
                                .slice(0, 2)
                                .join("")
                                .toUpperCase();

                            return (
                                <div
                                    key={idx}
                                    className="flex items-center justify-between p-2.5 rounded border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <Avatar className="h-7 w-7 text-[11px] font-bold bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200 border border-slate-300">
                                            <AvatarFallback>{userInitials}</AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                                {userName}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                                <Clock className="h-3 w-3" />
                                                <span>{item.formatted_time || "Baru saja"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right shrink-0">
                                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                            +{formatRupiah(item.selling_payment?.amount || 0)}
                                        </div>
                                        <span className="text-[10px] text-slate-500">
                                            Lunas
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
