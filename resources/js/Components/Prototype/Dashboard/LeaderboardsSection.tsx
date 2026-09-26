import { Skeleton } from "@/Components/ui/skeleton";
import { Info, Package, Search, Store } from "lucide-react";
import React, { useMemo, useState } from "react";
import { TopProductRow, TopSupplierRow } from "./types";
import { formatRupiah } from "./utils";

interface LeaderboardsSectionProps {
    loading: boolean;
    topProducts: TopProductRow[];
    topSuppliers: TopSupplierRow[];
}

export default function LeaderboardsSection({
    loading,
    topProducts,
    topSuppliers,
}: LeaderboardsSectionProps) {
    const [productSearch, setProductSearch] = useState("");
    const [supplierSearch, setSupplierSearch] = useState("");

    const maxProductQty = useMemo(() => {
        return Math.max(1, ...topProducts.map((p) => p.total_quantity));
    }, [topProducts]);

    const maxSupplierVal = useMemo(() => {
        return Math.max(1, ...topSuppliers.map((s) => s.estimated_value));
    }, [topSuppliers]);

    const filteredProducts = useMemo(() => {
        if (!productSearch) return topProducts;
        return topProducts.filter((p) =>
            p.product_name.toLowerCase().includes(productSearch.toLowerCase())
        );
    }, [topProducts, productSearch]);

    const filteredSuppliers = useMemo(() => {
        if (!supplierSearch) return topSuppliers;
        return topSuppliers.filter((s) =>
            s.supplier_name.toLowerCase().includes(supplierSearch.toLowerCase())
        );
    }, [topSuppliers, supplierSearch]);

    const getRankBadge = (index: number) => {
        if (index === 0) {
            return (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold text-[10px]">
                    1
                </span>
            );
        }
        if (index === 1) {
            return (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200 font-bold text-[10px]">
                    2
                </span>
            );
        }
        if (index === 2) {
            return (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-bold text-[10px] border border-slate-300 dark:border-slate-700">
                    3
                </span>
            );
        }
        return (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-transparent text-slate-500 font-medium text-[10px]">
                {index + 1}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                    <div
                        key={i}
                        className="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                        <Skeleton className="h-5 w-44" />
                        <div className="space-y-2.5">
                            {[1, 2, 3, 4, 5].map((j) => (
                                <Skeleton key={j} className="h-10 w-full rounded" />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Top Products Card */}
            <div className="bg-white dark:bg-slate-900 rounded-lg p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                        <div>
                            <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                    Top 10 Produk Terlaris Bulan Ini
                                </h2>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                Kuantitas unit produk terjual di kasir (data untuk restok)
                            </p>
                        </div>

                        {/* Search Input */}
                        <div className="relative w-full sm:w-40">
                            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Filter produk..."
                                value={productSearch}
                                onChange={(e) => setProductSearch(e.target.value)}
                                className="h-8 w-full pl-8 pr-3 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-400"
                            />
                        </div>
                    </div>

                    {/* Product List */}
                    <div className="mt-3 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                        {filteredProducts.length === 0 ? (
                            <div className="py-7 text-center text-xs text-slate-500">
                                {productSearch
                                    ? "Tidak ada produk yang sesuai dengan kata kunci pencarian."
                                    : "Belum ada produk yang tercatat terjual bulan ini."}
                            </div>
                        ) : (
                            filteredProducts.map((product, idx) => {
                                const fillPct = Math.round(
                                    (product.total_quantity / maxProductQty) *
                                        100
                                );
                                return (
                                    <div
                                        key={product.product_id}
                                        className="p-2.5 rounded border border-slate-200/70 dark:border-slate-800 bg-slate-50/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                                    >
                                        <div className="flex items-center justify-between gap-3 text-xs">
                                            <div className="flex items-center gap-2 min-w-0">
                                                {getRankBadge(idx)}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                    {product.product_name}
                                                </span>
                                            </div>
                                            <span className="shrink-0 font-bold text-slate-900 dark:text-slate-100">
                                                {product.total_quantity.toLocaleString("id-ID")}{" "}
                                                <span className="font-normal text-slate-500">
                                                    unit
                                                </span>
                                            </span>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="mt-2 h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-slate-800 dark:bg-slate-200 rounded-full"
                                                style={{
                                                    width: `${Math.max(fillPct, 3)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Footer Insight */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Jumlah Produk di Peringkat:</span>
                    <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                        {topProducts.length} Item
                    </strong>
                </div>
            </div>

            {/* Top Suppliers Card */}
            <div className="bg-white dark:bg-slate-900 rounded-lg p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                        <div>
                            <div className="flex items-center gap-2">
                                <Store className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                    Top 10 Vendor / Supplier
                                </h2>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                Berdasarkan total nilai transaksi produk yang laku di kasir
                            </p>
                        </div>

                        {/* Search Input */}
                        <div className="relative w-full sm:w-40">
                            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Filter vendor..."
                                value={supplierSearch}
                                onChange={(e) => setSupplierSearch(e.target.value)}
                                className="h-8 w-full pl-8 pr-3 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-400"
                            />
                        </div>
                    </div>

                    {/* Supplier List */}
                    <div className="mt-3 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                        {filteredSuppliers.length === 0 ? (
                            <div className="py-7 text-center text-xs text-slate-500">
                                {supplierSearch
                                    ? "Tidak ada vendor yang cocok dengan filter."
                                    : "Belum ada riwayat transaksi vendor bulan ini."}
                            </div>
                        ) : (
                            filteredSuppliers.map((supplier, idx) => {
                                const fillPct = Math.round(
                                    (supplier.estimated_value / maxSupplierVal) *
                                        100
                                );
                                return (
                                    <div
                                        key={supplier.supplier_id}
                                        className="p-2.5 rounded border border-slate-200/70 dark:border-slate-800 bg-slate-50/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                                    >
                                        <div className="flex items-center justify-between gap-3 text-xs">
                                            <div className="flex items-center gap-2 min-w-0">
                                                {getRankBadge(idx)}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                    {supplier.supplier_name}
                                                </span>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <span className="font-bold text-slate-900 dark:text-slate-100">
                                                    {formatRupiah(supplier.estimated_value)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="mt-2 h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-slate-800 dark:bg-slate-200 rounded-full"
                                                style={{
                                                    width: `${Math.max(fillPct, 3)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Footer Insight & Methodology Note */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Info className="h-3 w-3" />
                        Dihitung dari harga checkout riil
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                        {topSuppliers.length} Mitra Vendor
                    </strong>
                </div>
            </div>
        </div>
    );
}
