import { Avatar, AvatarFallback } from "@/Components/ui/avatar";
import { Skeleton } from "@/Components/ui/skeleton";
import { Clock, Users } from "lucide-react";
import React from "react";
import { TodaySalesResponse } from "./types";
import { formatRupiah } from "./utils";

interface CashierSessionSectionProps {
    loading: boolean;
    todaySales: TodaySalesResponse;
}

export default function CashierSessionSection({
    loading,
    todaySales,
}: CashierSessionSectionProps) {
    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-5 w-44" />
                    <Skeleton className="h-5 w-20" />
                </div>
                <div className="space-y-2.5">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-14 w-full rounded" />
                    ))}
                </div>
            </div>
        );
    }

    const totalToday = todaySales.total_sales_today || 0;
    const breakdown = todaySales.breakdown || [];

    return (
        <div className="bg-white dark:bg-slate-900 rounded-lg p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                Penjualan Kasir & Sesi Hari Ini
                            </h2>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Kontribusi omset per kasir yang sedang bertugas hari ini
                        </p>
                    </div>

                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {todaySales.total_transactions_today} Trx
                    </span>
                </div>

                {/* Content */}
                <div className="mt-3">
                    {breakdown.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-7 text-center space-y-2">
                            <div className="h-9 w-9 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                <Clock className="h-4 w-4 text-slate-400" />
                            </div>
                            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Belum ada transaksi kasir hari ini.
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[280px]">
                                Data performa kasir akan muncul secara otomatis saat kasir memproses pesanan checkout di sistem.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                            {breakdown.map((row) => {
                                const sharePct =
                                    totalToday > 0
                                        ? Math.round(
                                              (row.total_amount / totalToday) *
                                                  100
                                          )
                                        : 0;

                                const initials = (row.user_name || "K")
                                    .split(" ")
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join("")
                                    .toUpperCase();

                                return (
                                    <div
                                        key={`${row.session_id}-${row.user_id}`}
                                        className="p-3 rounded border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <Avatar className="h-7 w-7 text-[11px] font-bold border border-slate-300 dark:border-slate-700 bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                                                    <AvatarFallback>{initials}</AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                                        {row.user_name}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                                        {row.session_name} •{" "}
                                                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                                                            {row.transaction_count} transaksi
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                                    {formatRupiah(row.total_amount)}
                                                </div>
                                                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                                    {sharePct}% dari omset
                                                </span>
                                            </div>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="mt-2 h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-slate-800 dark:bg-slate-200 rounded-full"
                                                style={{ width: `${Math.max(sharePct, 2)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Summary */}
            {breakdown.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Akumulasi Hari Ini:</span>
                    <strong className="text-slate-900 dark:text-slate-100 font-bold">
                        {formatRupiah(totalToday)}
                    </strong>
                </div>
            )}
        </div>
    );
}
