import { Skeleton } from "@/Components/ui/skeleton";
import { CreditCard, QrCode, Wallet } from "lucide-react";
import React, { useMemo } from "react";
import { PaymentMethodBreakdownRow } from "./types";
import { formatCompactRupiah, formatRupiah } from "./utils";

interface PaymentMethodSectionProps {
    loading: boolean;
    breakdown: PaymentMethodBreakdownRow[];
}

export default function PaymentMethodSection({
    loading,
    breakdown,
}: PaymentMethodSectionProps) {
    const totalCount = useMemo(
        () => breakdown.reduce((acc, row) => acc + (row.count || 0), 0),
        [breakdown]
    );

    const sortedRows = useMemo(() => {
        return [...breakdown].sort((a, b) => b.count - a.count);
    }, [breakdown]);

    const topMethod = sortedRows[0];

    // Method Palette: High-contrast, accessible, no neon slop
    const METHOD_COLORS: Record<string, { fill: string; bg: string; text: string }> = {
        "Transfer via BCA": {
            fill: "#1D4ED8",
            bg: "bg-blue-50 dark:bg-blue-950/60",
            text: "text-blue-700 dark:text-blue-300",
        },
        "Cash/Tunai": {
            fill: "#6D28D9",
            bg: "bg-purple-50 dark:bg-purple-950/60",
            text: "text-purple-700 dark:text-purple-300",
        },
        QRIS: {
            fill: "#B45309",
            bg: "bg-amber-50 dark:bg-amber-950/60",
            text: "text-amber-700 dark:text-amber-300",
        },
    };

    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 space-y-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-2.5 w-full rounded" />
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-14 w-full rounded" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-lg p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                Komposisi Metode Pembayaran
                            </h2>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Porsi volume & nominal per metode bulan ini
                        </p>
                    </div>

                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {totalCount.toLocaleString("id-ID")} Transaksi
                    </span>
                </div>

                {/* Multi-segment Combined Progress Bar */}
                {totalCount > 0 && (
                    <div className="mt-4">
                        <div className="flex h-2 w-full rounded overflow-hidden bg-slate-100 dark:bg-slate-800 gap-0.5">
                            {sortedRows.map((row) => {
                                const pct = (row.count / totalCount) * 100;
                                const color =
                                    METHOD_COLORS[row.payment_method]?.fill ||
                                    "#64748B";
                                return (
                                    <div
                                        key={row.payment_method}
                                        style={{
                                            width: `${pct}%`,
                                            backgroundColor: color,
                                        }}
                                        title={`${row.payment_method}: ${Math.round(pct)}%`}
                                    />
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* List of Methods */}
                <div className="mt-4 space-y-2">
                    {totalCount === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                            Belum ada transaksi metode pembayaran bulan ini.
                        </div>
                    ) : (
                        sortedRows.map((row) => {
                            const pct = Math.round((row.count / totalCount) * 100);
                            const palette =
                                METHOD_COLORS[row.payment_method] || {
                                    fill: "#64748B",
                                    bg: "bg-slate-100",
                                    text: "text-slate-700",
                                };

                            const getIcon = (method: string) => {
                                if (method.toLowerCase().includes("bca")) {
                                    return <CreditCard className="h-4 w-4" />;
                                }
                                if (method.toLowerCase().includes("qris")) {
                                    return <QrCode className="h-4 w-4" />;
                                }
                                return <Wallet className="h-4 w-4" />;
                            };

                            return (
                                <div
                                    key={row.payment_method}
                                    className="flex items-center justify-between p-2.5 rounded border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div
                                            className={`h-7 w-7 rounded flex items-center justify-center ${palette.bg} ${palette.text}`}
                                        >
                                            {getIcon(row.payment_method)}
                                        </div>
                                        <div>
                                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                {row.payment_method}
                                            </div>
                                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {row.count.toLocaleString("id-ID")}{" "}
                                                transaksi ({pct}%)
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                            {formatRupiah(row.total)}
                                        </div>
                                        <div className="text-[10px] text-slate-500">
                                            {formatCompactRupiah(row.total)}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Bottom Insight */}
            {topMethod && (
                <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between">
                    <span>Metode Dominan:</span>
                    <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                        {topMethod.payment_method} ({Math.round((topMethod.count / totalCount) * 100)}% transaksi)
                    </strong>
                </div>
            )}
        </div>
    );
}
