import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/Components/ui/alert-dialog";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import axios from "axios";
import React, { useState } from "react";

interface CarryOverProduct {
    id: number;
    name: string;
    stock_quantity: number;
    initial_quantity: number;
}

interface ResetStatus {
    status: string;
    has_pending_out: boolean;
    source_return_date: string | null;
    is_already_reset: boolean;
    last_reset: {
        id: number;
        source_return_date: string | null;
        created_at: string;
        product_count: number;
    } | null;
    carry_over_products: CarryOverProduct[];
}

interface ResetWithAlertProps {
    handleReset: (payload?: {
        force_manual?: boolean;
        carry_over_adjustments?: Record<number, number>;
    }) => Promise<boolean>;
}

export default function ResetWithAlert({ handleReset }: ResetWithAlertProps) {
    const [open, setOpen] = useState(false);
    const [loadingStatus, setLoadingStatus] = useState(false);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [status, setStatus] = useState<ResetStatus | null>(null);
    const [adjustments, setAdjustments] = useState<Record<number, number>>({});

    const fetchStatus = async () => {
        setLoadingStatus(true);
        setFetchError(null);
        try {
            const res = await axios.get(route("backsite.product.reset-status"));
            if (res.data?.status === "success") {
                setStatus(res.data);
                const initialAdjustments: Record<number, number> = {};
                (res.data.carry_over_products || []).forEach(
                    (p: CarryOverProduct) => {
                        initialAdjustments[p.id] = p.stock_quantity;
                    }
                );
                setAdjustments(initialAdjustments);
            } else {
                setFetchError("Respons status siklus tidak valid.");
            }
        } catch (err: any) {
            console.error("Failed to fetch reset status:", err);
            setStatus(null);
            setFetchError(
                err.response?.data?.message ||
                    "Gagal memeriksa status siklus pengembalian. Silakan coba lagi."
            );
        } finally {
            setLoadingStatus(false);
        }
    };

    const handleOpenChange = (nextOpen: boolean) => {
        setOpen(nextOpen);
        if (nextOpen) {
            fetchStatus();
        }
    };

    const handleAdjustmentChange = (productId: number, val: string) => {
        const num = val === "" ? 0 : parseInt(val, 10);
        setAdjustments((prev) => ({
            ...prev,
            [productId]: isNaN(num) ? 0 : Math.max(0, num),
        }));
    };

    const onConfirmNormal = async () => {
        setSubmitting(true);
        try {
            const ok = await handleReset({ force_manual: false });
            if (ok) {
                setOpen(false);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const onConfirmEmergency = async () => {
        setSubmitting(true);
        try {
            const ok = await handleReset({
                force_manual: true,
                carry_over_adjustments: adjustments,
            });
            if (ok) {
                setOpen(false);
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={handleOpenChange}>
            <AlertDialogTrigger asChild>
                <Button
                    variant="destructive"
                    size="sm"
                    className="bg-red-500 hover:bg-red-600"
                >
                    Tutup Siklus
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-w-lg">
                {loadingStatus ? (
                    <div className="py-8 flex flex-col items-center justify-center space-y-2">
                        <div className="h-6 w-6 border-2 border-primary border-t-transparent animate-spin rounded-full" />
                        <span className="text-sm text-muted-foreground">
                            Memeriksa status siklus pengembalian...
                        </span>
                    </div>
                ) : fetchError || !status ? (
                    /* --- FETCH ERROR STATE --- */
                    <>
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-red-700">
                                Gagal Memuat Status Siklus
                            </AlertDialogTitle>
                            <AlertDialogDescription asChild>
                                <div className="space-y-2 text-sm text-gray-600">
                                    <div className="rounded-md bg-red-50 border border-red-200 p-3 text-red-900 text-xs">
                                        {fetchError ||
                                            "Status siklus tidak dapat dimuat."}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Periksa koneksi atau izin akses Anda, lalu coba muat ulang status siklus.
                                    </p>
                                </div>
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Tutup</AlertDialogCancel>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={fetchStatus}
                            >
                                Coba Lagi
                            </Button>
                        </AlertDialogFooter>
                    </>
                ) : status.has_pending_out ? (
                    /* --- NORMAL RESET MODE --- */
                    <>
                        <AlertDialogHeader>
                            <div className="flex items-center justify-between">
                                <AlertDialogTitle>
                                    Tutup Siklus Minggu Ini?
                                </AlertDialogTitle>
                                <Badge variant="outline" className="text-xs">
                                    Normal
                                </Badge>
                            </div>
                            <AlertDialogDescription asChild>
                                <div className="space-y-3 text-sm text-gray-600">
                                    <div className="rounded-md bg-blue-50 border border-blue-200 p-2.5 text-blue-900 text-xs">
                                        Data pengembalian ditemukan:{" "}
                                        <b>{status.source_return_date}</b>.
                                    </div>
                                    <p>Stok akan diatur ulang dengan aturan:</p>
                                    <ul className="list-disc space-y-1 pl-5">
                                        <li>
                                            Produk vendor biasa &rarr; <b>0</b>,
                                            karena barangnya dibawa pulang dan
                                            disetor ulang minggu depan.
                                        </li>
                                        <li>
                                            Produk bertanda{" "}
                                            <b className="text-amber-700">
                                                MENGENDAP
                                            </b>{" "}
                                            &rarr; <b>sisa hasil hitung</b>{" "}
                                            pengembalian, bukan 0.
                                        </li>
                                    </ul>
                                    <p className="text-xs text-muted-foreground">
                                        Semua perubahan dicatat di history
                                        reset. Tidak bisa dibatalkan.
                                    </p>
                                </div>
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel disabled={submitting}>
                                Batal
                            </AlertDialogCancel>
                            <Button
                                disabled={submitting}
                                className="bg-red-600 text-white hover:bg-red-700"
                                onClick={onConfirmNormal}
                            >
                                {submitting ? "Memproses..." : "Tutup Siklus"}
                            </Button>
                        </AlertDialogFooter>
                    </>
                ) : (
                    /* --- EMERGENCY / MANUAL RESET MODE (No /out yet OR already reset previously) --- */
                    <>
                        <AlertDialogHeader>
                            <div className="flex items-center justify-between">
                                <AlertDialogTitle className="text-amber-800">
                                    Tutup Siklus Manual / Darurat
                                </AlertDialogTitle>
                                <Badge
                                    variant="secondary"
                                    className="bg-amber-100 text-amber-800 border-amber-300 text-xs"
                                >
                                    Mode Manual
                                </Badge>
                            </div>
                            <AlertDialogDescription asChild>
                                <div className="space-y-3 text-sm">
                                    {status.is_already_reset ? (
                                        <div className="rounded-md bg-blue-50 border border-blue-200 p-3 text-blue-900 text-xs space-y-1">
                                            <p className="font-semibold">
                                                Siklus Terakhir ({status.source_return_date}) Sudah Pernah Direset
                                            </p>
                                            {status.last_reset && (
                                                <p>
                                                    Reset terakhir dicatat pada{" "}
                                                    <b>{status.last_reset.created_at}</b>{" "}
                                                    ({status.last_reset.product_count} produk).
                                                </p>
                                            )}
                                            <p>
                                                Jika pengembalian minggu terbaru dilakukan secara manual di luar sistem (<code>/out</code>) dan masih ada stok vendor yang perlu dibersihkan ke <b>0</b>, Anda tetap bisa melanjutkan dengan mode manual di bawah ini.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-amber-900 text-xs space-y-1">
                                            <p className="font-semibold">
                                                Pengembalian Fisik Belum Dicatat di Sistem
                                            </p>
                                            <p>
                                                Transaksi pengembalian (<code>/out</code>) untuk siklus ini belum diinput di aplikasi. Anda dapat menutup siklus secara manual agar stok vendor bersih ke 0 untuk jualan minggu ini.
                                            </p>
                                        </div>
                                    )}

                                    <div className="space-y-1 text-xs text-gray-700">
                                        <p>
                                            • <b>Produk Vendor Biasa:</b> Otomatis
                                            direset ke <b>0</b> (karena barang
                                            sudah dibawa pulang).
                                        </p>
                                        <p>
                                            •{" "}
                                            <b className="text-amber-700">
                                                Produk Mengendap (Freezer):
                                            </b>{" "}
                                            Stok dipertahankan sesuai sistem
                                            atau koreksi fisik manual di bawah:
                                        </p>
                                    </div>

                                    {status.carry_over_products?.length > 0 ? (
                                        <div className="border rounded-md max-h-48 overflow-y-auto divide-y bg-gray-50/50">
                                            <div className="grid grid-cols-12 gap-2 px-3 py-1.5 bg-gray-100 text-xs font-semibold text-gray-600">
                                                <div className="col-span-7">
                                                    Nama Produk Freezer
                                                </div>
                                                <div className="col-span-2 text-right">
                                                    Sistem
                                                </div>
                                                <div className="col-span-3 text-right">
                                                    Sisa Riil
                                                </div>
                                            </div>
                                            {status.carry_over_products.map(
                                                (item) => (
                                                    <div
                                                        key={item.id}
                                                        className="grid grid-cols-12 gap-2 px-3 py-2 items-center text-xs"
                                                    >
                                                        <div className="col-span-7 font-medium text-gray-800 truncate">
                                                            {item.name}
                                                        </div>
                                                        <div className="col-span-2 text-right text-gray-500">
                                                            {item.stock_quantity}
                                                        </div>
                                                        <div className="col-span-3 flex justify-end">
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                className="h-7 w-20 text-right text-xs px-1"
                                                                value={
                                                                    adjustments[
                                                                        item.id
                                                                    ] ??
                                                                    item.stock_quantity
                                                                }
                                                                onChange={(e) =>
                                                                    handleAdjustmentChange(
                                                                        item.id,
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-muted-foreground italic">
                                            Tidak ada produk carry-over aktif.
                                        </p>
                                    )}

                                    <p className="text-[11px] text-muted-foreground">
                                        Perubahan akan dicatat dalam history
                                        reset sebagai <i>manual reset</i>.
                                    </p>
                                </div>
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel disabled={submitting}>
                                Batal
                            </AlertDialogCancel>
                            <Button
                                disabled={submitting}
                                className="bg-amber-600 text-white hover:bg-amber-700"
                                onClick={onConfirmEmergency}
                            >
                                {submitting
                                    ? "Memproses..."
                                    : "Tutup Siklus Manual"}
                            </Button>
                        </AlertDialogFooter>
                    </>
                )}
            </AlertDialogContent>
        </AlertDialog>
    );
}
