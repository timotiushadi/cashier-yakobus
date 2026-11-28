import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import FontSizeControl from "@/Components/Prototype/FontSizeControl";
import { User } from "@/types";
import { ArrowLeftRight, Clock, RefreshCw } from "lucide-react";
import React, { useEffect, useState } from "react";

interface DashboardHeaderProps {
    user: User;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    onRefreshAll: () => void;
    isRefreshing: boolean;
    lastUpdated: Date;
}

export default function DashboardHeader({
    user,
    activeTab,
    setActiveTab,
    onRefreshAll,
    isRefreshing,
    lastUpdated,
}: DashboardHeaderProps) {
    const [currentDateTime, setCurrentDateTime] = useState<string>("");

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const dateStr = now.toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
            });
            const timeStr = now.toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            });
            setCurrentDateTime(`${dateStr} • ${timeStr} WIB`);
        };

        updateTime();
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    const tabs = [
        { id: "all", label: "Semua Metrik" },
        { id: "consignment", label: "Bagi Hasil & Konsinyasi" },
        { id: "comparisons", label: "Perbandingan (YoY, MoM, WoW)" },
        { id: "trends", label: "Tren Omset & Pembayaran" },
        { id: "operations", label: "Operasional Kasir Hari Ini" },
        { id: "leaderboards", label: "Produk & Vendor" },
    ];

    return (
        <header className="space-y-3">
            {/* Top Prototype Information & Switcher Banner (Anti-Slop: Grounded, no generic AI gradient/sparkles) */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900 text-slate-100 px-4 py-3 rounded-lg border border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="flex h-7 px-2 items-center justify-center rounded bg-slate-800 text-slate-200 text-xs font-mono font-semibold border border-slate-700">
                        PROTOTYPE
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-white">
                            Tampilan Prototipe Dashboard V2
                        </div>
                        <p className="text-xs text-slate-400">
                            Versi evaluasi tata letak data statistik kasir. Tampilan lama tetap aktif tanpa perubahan.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                    <FontSizeControl theme="dark" />
                    <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border-slate-700 text-xs h-8 gap-1.5 shadow-none"
                    >
                        <a href={route("dashboard")}>
                            <ArrowLeftRight className="h-3.5 w-3.5 text-slate-400" />
                            Kembali ke Tampilan Lama
                        </a>
                    </Button>
                </div>
            </div>

            {/* Main Action Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                            <Clock className="h-3.5 w-3.5 text-slate-500" />
                            <span>{currentDateTime}</span>
                            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
                            <span className="hidden sm:inline">
                                Terakhir diperbarui: {lastUpdated.toLocaleTimeString("id-ID")}
                            </span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Statistik Penjualan & Performa Kasir
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                            Pengguna: <strong className="text-slate-900 dark:text-slate-200 font-semibold">{user.name}</strong>. Pantau transaksi operasional harian, rekap bulanan, dan kontribusi vendor.
                        </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-2.5">
                        <Button
                            onClick={onRefreshAll}
                            disabled={isRefreshing}
                            variant="outline"
                            size="sm"
                            className="text-xs font-semibold gap-1.5 h-9 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                            <RefreshCw
                                className={`h-3.5 w-3.5 text-slate-600 dark:text-slate-300 ${
                                    isRefreshing ? "animate-spin text-blue-600" : ""
                                }`}
                            />
                            {isRefreshing ? "Menyinkronkan..." : "Segarkan Semua Data"}
                        </Button>
                    </div>
                </div>

                {/* Navigation Filter Tabs */}
                <nav
                    aria-label="Filter kategori metrik"
                    className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
                >
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-3 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                                    isActive
                                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 font-medium"
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}
