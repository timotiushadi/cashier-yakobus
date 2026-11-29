import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/Components/ui/alert-dialog";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/Components/ui/sheet";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import {
    ALargeSmall,
    ArrowLeft,
    Barcode,
    Building2,
    CheckCircle2,
    Clock,
    FileText,
    History,
    Minus,
    Package,
    PackagePlus,
    Plus,
    Printer,
    RefreshCw,
    RotateCcw,
    ScanBarcode,
    ScanSearch,
    Search,
    ShoppingBag,
    Trash2,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

import FontSizeControl from "@/Components/Prototype/FontSizeControl";

const formatRp = (value: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    })
        .format(value)
        .replace(/,00$/, ",-");

interface CartItem {
    id: number;
    name: string;
    selling_price: number;
    barcode: string;
    quantity: number;
    total_price: number;
    supplier?: {
        id: number;
        no: string | number;
        name: string;
    };
}

export default function InSupplierProductPrototype({ auth }: { auth: any }) {
    const { toast } = useToast();
    const barcodeInputRef = useRef<HTMLInputElement>(null);

    // Cart & History State
    const [cart, setCart] = useState<CartItem[]>([]);
    const [history, setHistory] = useState<any[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [historySearch, setHistorySearch] = useState("");
    const [historyRange, setHistoryRange] = useState<"today" | "7d" | "30d" | "custom">("today");
    const [historyDate, setHistoryDate] = useState<string>(() =>
        new Date().toISOString().slice(0, 10),
    );
    const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

    // Scanner & Submission State
    const [barcodeInput, setBarcodeInput] = useState("");
    const [isScanning, setIsScanning] = useState(false);
    const [keyboardMode, setKeyboardMode] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);


    const refocus = () => {
        barcodeInputRef.current?.focus();
    };

    // Listen to F2 shortcut for refocusing scanner
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "F2") {
                e.preventDefault();
                refocus();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    // Fetch history with optional period/date filter
    const fetchHistory = async (
        rangeOverride = historyRange,
        dateOverride = historyDate,
    ) => {
        setLoadingHistory(true);
        try {
            const params: Record<string, string> = { range: rangeOverride };
            if (rangeOverride === "custom" && dateOverride) {
                params.date = dateOverride;
            }
            const res = await axios.get(route("api.in.history"), { params });
            setHistory(res.data);
        } catch (error) {
            console.error("Gagal memuat riwayat", error);
        } finally {
            setLoadingHistory(false);
        }
    };

    useEffect(() => {
        refocus();
    }, []);

    useEffect(() => {
        fetchHistory(historyRange, historyDate);
    }, [historyRange, historyDate]);

    // Auto refocus when cart becomes empty
    const prevCartLen = useRef(cart.length);
    useEffect(() => {
        if (prevCartLen.current > 0 && cart.length === 0) {
            refocus();
        }
        prevCartLen.current = cart.length;
    }, [cart.length]);

    // Handle barcode scan / manual submission
    const handleBarcodeSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const code = barcodeInput.trim();
        if (!code) return;

        if (!/^\d{6,}$/.test(code)) {
            toast({
                variant: "destructive",
                title: "Format Barcode Tidak Sesuai",
                description: "Barcode minimal harus terdiri dari 6 angka.",
            });
            return;
        }

        if (isScanning) return;
        setIsScanning(true);

        try {
            const res = await axios.get(route("api.product.item", code));
            const p = res.data.transactions;

            if (!p) {
                throw new Error("Data produk tidak ditemukan.");
            }

            // Add to cart
            setCart((prev) => {
                const existingIndex = prev.findIndex((i) => i.id === p.id);
                if (existingIndex >= 0) {
                    return prev.map((item, idx) =>
                        idx === existingIndex
                            ? {
                                  ...item,
                                  quantity: item.quantity + 1,
                                  total_price:
                                      (item.quantity + 1) * item.selling_price,
                              }
                            : item,
                    );
                }
                return [
                    ...prev,
                    {
                        id: p.id,
                        name: p.name,
                        selling_price: parseFloat(p.selling_price) || 0,
                        barcode: p.barcode,
                        quantity: 1,
                        total_price: parseFloat(p.selling_price) || 0,
                        supplier: p.supplier
                            ? {
                                  id: p.supplier.id,
                                  no: p.supplier.no,
                                  name: p.supplier.name,
                              }
                            : undefined,
                    },
                ];
            });

            toast({
                title: "Barang Berhasil Ditambahkan",
                description: `${p.name} (1 pcs)`,
                duration: 1500,
            });

            setBarcodeInput("");
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Barang Tidak Ditemukan",
                description:
                    error.response?.data?.error ??
                    "Barcode tidak terdaftar di sistem.",
                duration: 2500,
            });
        } finally {
            setIsScanning(false);
            refocus();
        }
    };

    // Steppers
    const changeQty = (index: number, qty: number) => {
        const validQty = Math.max(1, qty);
        setCart((prev) =>
            prev.map((item, i) =>
                i === index
                    ? {
                          ...item,
                          quantity: validQty,
                          total_price: validQty * item.selling_price,
                      }
                    : item,
            ),
        );
    };

    const removeItem = (index: number) => {
        setCart((prev) => prev.filter((_, i) => i !== index));
        refocus();
    };

    const clearCart = () => {
        setCart([]);
        refocus();
    };

    // Submitting transaction
    const handleFinalSubmit = async () => {
        if (cart.length === 0) return;
        setIsSubmitting(true);
        try {
            const payload = {
                data: {
                    items: cart,
                },
            };
            const res = await axios.post(
                route("frontsite.in.product.update"),
                payload,
            );
            if (res.status === 200) {
                toast({
                    title: "Setoran Barang Disimpan",
                    description: `${cart.length} item berhasil dicatat ke stok masuk.`,
                    duration: 3500,
                });
                setCart([]);
                setConfirmModalOpen(false);
                fetchHistory();
                refocus();
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Gagal Menyimpan",
                description:
                    error.response?.data?.message ??
                    "Terjadi kesalahan saat memproses data.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Revert single history item
    const handleRevertHistory = async (itemId: number) => {
        try {
            const res = await axios.post(
                route("backsite.transaction.in.revert", itemId),
            );
            if (res.status === 200) {
                toast({
                    title: "Berhasil Dibatalkan",
                    description: res.data.message || "Stok telah dikembalikan.",
                });
                fetchHistory();
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Gagal Membatalkan",
                description:
                    error.response?.data?.message ??
                    "Tidak dapat membatalkan item ini.",
            });
        }
    };

    // Aggregates & Metrics
    const totalQty = useMemo(
        () => cart.reduce((sum, item) => sum + item.quantity, 0),
        [cart],
    );
    const totalValue = useMemo(
        () => cart.reduce((sum, item) => sum + item.total_price, 0),
        [cart],
    );
    const uniqueSuppliers = useMemo(() => {
        const set = new Set<string>();
        cart.forEach((i) => {
            if (i.supplier?.name) set.add(i.supplier.name);
        });
        return set.size;
    }, [cart]);

    // History filtering
    const filteredHistory = useMemo(() => {
        if (!historySearch.trim()) return history;
        const q = historySearch.toLowerCase();
        return history.filter(
            (item) =>
                item.supplier?.name?.toLowerCase().includes(q) ||
                item.product?.name?.toLowerCase().includes(q) ||
                item.product?.barcode?.toLowerCase().includes(q),
        );
    }, [history, historySearch]);

    const historyTotalQty = useMemo(
        () =>
            history.reduce(
                (acc, h) => acc + (Number(h.supply_quantity) || 0),
                0,
            ),
        [history],
    );

    return (
        <Authenticated user={auth.user}>
            <Head title="Setor Awal V2 - Prototipe" />

            <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50/70">
                {/* ─────────────────────────────────────────────────────────────
                    HEADER & TOP BAR
                ────────────────────────────────────────────────────────────── */}
                <header className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        {/* Title & Context */}
                        <div className="flex items-center gap-3">
                            <Link
                                href={route("prototype.dashboard")}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                                title="Kembali ke Dashboard Prototipe"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h1 className="text-lg font-bold text-slate-900 sm:text-xl tracking-tight">
                                        Penerimaan Setor Barang
                                    </h1>
                                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-100 text-xs font-semibold px-2">
                                        Prototipe V2
                                    </Badge>
                                </div>
                                <p className="text-xs text-slate-500">
                                    Input dan verifikasi stok fisik awal dari vendor sebelum sesi penjualan dibuka.
                                </p>
                            </div>
                        </div>

                        {/* Toolbar: Font Size + Mobile History Sheet Trigger */}
                        <div className="flex items-center gap-2.5">
                            {/* Font Sizer */}
                            <FontSizeControl />

                            {/* Mobile History Trigger */}
                            <div className="lg:hidden">
                                <Sheet
                                    open={mobileHistoryOpen}
                                    onOpenChange={setMobileHistoryOpen}
                                >
                                    <SheetTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 gap-1.5 border-slate-300 text-slate-700 bg-white shadow-sm"
                                        >
                                            <History className="h-4 w-4 text-slate-500" />
                                            <span>Riwayat Hari Ini</span>
                                            {history.length > 0 && (
                                                <Badge
                                                    variant="secondary"
                                                    className="ml-1 h-5 px-1.5 text-[10px]"
                                                >
                                                    {history.length}
                                                </Badge>
                                            )}
                                        </Button>
                                    </SheetTrigger>
                                    <SheetContent
                                        side="right"
                                        className="w-full sm:max-w-md p-0 flex flex-col"
                                    >
                                        <SheetHeader className="p-4 border-b border-slate-200">
                                            <SheetTitle className="text-base font-bold flex items-center justify-between">
                                                <span className="flex items-center gap-2">
                                                    <History className="h-4 w-4 text-emerald-700" />
                                                    Riwayat Masuk Hari Ini
                                                </span>
                                                <Badge variant="outline">
                                                    {history.length} transaksi
                                                </Badge>
                                            </SheetTitle>
                                        </SheetHeader>
                                        <div className="p-3 border-b border-slate-200 bg-slate-50 space-y-2">
                                            <div className="grid grid-cols-4 gap-1 bg-slate-200/70 p-0.5 rounded-md">
                                                {(
                                                    [
                                                        { v: "today", l: "Hari Ini" },
                                                        { v: "7d", l: "7 Hari" },
                                                        { v: "30d", l: "30 Hari" },
                                                        { v: "custom", l: "Tanggal" },
                                                    ] as const
                                                ).map((opt) => (
                                                    <button
                                                        key={opt.v}
                                                        type="button"
                                                        onClick={() => setHistoryRange(opt.v)}
                                                        className={`px-1.5 py-1 rounded text-[11px] font-medium transition-colors ${
                                                            historyRange === opt.v
                                                                ? "bg-white text-slate-900 shadow-2xs"
                                                                : "text-slate-600 hover:text-slate-900"
                                                        }`}
                                                    >
                                                        {opt.l}
                                                    </button>
                                                ))}
                                            </div>
                                            {historyRange === "custom" && (
                                                <input
                                                    type="date"
                                                    value={historyDate}
                                                    onChange={(e) => setHistoryDate(e.target.value)}
                                                    className="w-full h-8 px-2.5 text-xs rounded-md border border-slate-300 bg-white"
                                                />
                                            )}
                                            <div className="relative">
                                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                                <input
                                                    type="text"
                                                    placeholder="Cari vendor / produk…"
                                                    value={historySearch}
                                                    onChange={(e) =>
                                                        setHistorySearch(e.target.value)
                                                    }
                                                    className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-slate-300 bg-white"
                                                />
                                            </div>
                                        </div>
                                        <ScrollArea className="flex-1 p-3">
                                            {renderHistoryList(
                                                filteredHistory,
                                                loadingHistory,
                                                () => fetchHistory(historyRange, historyDate),
                                                handleRevertHistory,
                                                historyRange === "7d" || historyRange === "30d",
                                            )}
                                        </ScrollArea>
                                    </SheetContent>
                                </Sheet>
                            </div>
                        </div>
                    </div>

                    {/* Batch Summary Counters Bar */}
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-xs flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                                <Package className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                                    Jenis Barang (SKU)
                                </p>
                                <p className="text-base font-bold text-slate-900 leading-tight">
                                    {cart.length}{" "}
                                    <span className="text-xs font-normal text-slate-500">
                                        item
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-xs flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                                <ShoppingBag className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                                    Total Kuantitas
                                </p>
                                <p className="text-base font-bold text-slate-900 leading-tight">
                                    {totalQty}{" "}
                                    <span className="text-xs font-normal text-slate-500">
                                        pcs
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-xs flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-700">
                                <Building2 className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                                    Supplier Terlibat
                                </p>
                                <p className="text-base font-bold text-slate-900 leading-tight">
                                    {uniqueSuppliers}{" "}
                                    <span className="text-xs font-normal text-slate-500">
                                        vendor
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-xs flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-indigo-50 text-indigo-700">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                                    Nilai Barang
                                </p>
                                <p className="text-base font-bold text-slate-900 leading-tight truncate">
                                    {formatRp(totalValue)}
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* ─────────────────────────────────────────────────────────────
                    MAIN WORKSPACE: 2-COLUMN DESKTOP (CART & SCANNER + HISTORY)
                ────────────────────────────────────────────────────────────── */}
                <div className="flex-1 p-3 sm:p-4 lg:p-6">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6 items-start">
                        {/* LEFT COLUMN: SCANNER + CART (8 cols on lg, 9 cols on xl) */}
                        <div className="lg:col-span-8 xl:col-span-8 space-y-4">
                            {/* Fast Scanner Station Card */}
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                                <form onSubmit={handleBarcodeSubmit} className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label
                                            htmlFor="barcode-input"
                                            className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
                                        >
                                            <ScanBarcode className="h-4 w-4 text-emerald-600" />
                                            Stasiun Pemindai Barcode
                                        </label>
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="inline-flex items-center gap-1 text-slate-500">
                                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                                Scanner Aktif
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setKeyboardMode((prev) => !prev);
                                                    refocus();
                                                }}
                                                className={`px-2 py-0.5 rounded border text-[11px] font-medium transition-colors ${
                                                    keyboardMode
                                                        ? "bg-slate-900 text-white border-slate-900"
                                                        : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                                                }`}
                                            >
                                                {keyboardMode ? "Mode Keyboard Aktif" : "Beralih ke Manual"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="relative flex items-center gap-2">
                                        <div className="relative flex-1">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Barcode className="h-5 w-5 text-slate-400" />
                                            </div>
                                            <input
                                                id="barcode-input"
                                                ref={barcodeInputRef}
                                                type="text"
                                                inputMode={keyboardMode ? "numeric" : "none"}
                                                value={barcodeInput}
                                                onChange={(e) => setBarcodeInput(e.target.value)}
                                                placeholder="Arahkan scanner gun atau ketik nomor barcode, lalu Enter…"
                                                autoComplete="off"
                                                disabled={isScanning}
                                                className="block w-full rounded-lg border-2 border-slate-300 pl-10 pr-20 py-2.5 text-base font-mono text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none transition-all shadow-xs"
                                            />
                                            <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
                                                {barcodeInput && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setBarcodeInput("");
                                                            refocus();
                                                        }}
                                                        className="text-slate-400 hover:text-slate-600 p-1"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                                <kbd className="hidden sm:inline-block rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
                                                    Enter ↵
                                                </kbd>
                                            </div>
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={isScanning || !barcodeInput.trim()}
                                            className="h-11 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-medium shrink-0 shadow-xs"
                                        >
                                            {isScanning ? (
                                                <RefreshCw className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <PackagePlus className="h-4 w-4 mr-1.5" />
                                            )}
                                            <span>Tambah</span>
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={refocus}
                                            className="h-11 px-3 border-slate-300 text-slate-700 hover:bg-slate-100 shrink-0"
                                            title="Fokus Ulang Input Scanner (F2)"
                                        >
                                            <ScanSearch className="h-4 w-4 text-slate-600 sm:mr-1.5" />
                                            <span className="hidden sm:inline text-xs font-mono">F2</span>
                                        </Button>
                                    </div>
                                </form>
                            </div>

                            {/* Cart Table Container */}
                            <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col">
                                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-sm font-bold text-slate-900">
                                            Daftar Barang Masuk (Batch Saat Ini)
                                        </h2>
                                        {cart.length > 0 && (
                                            <Badge variant="secondary" className="font-semibold text-xs">
                                                {cart.length} SKU
                                            </Badge>
                                        )}
                                    </div>
                                    {cart.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={clearCart}
                                            className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Kosongkan Keranjang
                                        </button>
                                    )}
                                </div>

                                {/* Table Content */}
                                {cart.length === 0 ? (
                                    <div className="py-16 px-4 text-center flex flex-col items-center justify-center">
                                        <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                                            <ScanBarcode className="h-8 w-8 stroke-[1.5]" />
                                        </div>
                                        <h3 className="text-sm font-bold text-slate-800 mb-1">
                                            Keranjang Masuk Masih Kosong
                                        </h3>
                                        <p className="text-xs text-slate-500 max-w-sm">
                                            Arahkan scanner gun pada barcode produk vendor atau masukkan barcode manual di atas untuk mulai mencatat penerimaan barang.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                                                <tr>
                                                    <th className="py-2.5 px-4 w-12 text-center">#</th>
                                                    <th className="py-2.5 px-4">Barang &amp; Barcode</th>
                                                    <th className="py-2.5 px-4 hidden md:table-cell">Supplier</th>
                                                    <th className="py-2.5 px-4 text-right">Harga Jual</th>
                                                    <th className="py-2.5 px-4 text-center w-36">Jumlah (Qty)</th>
                                                    <th className="py-2.5 px-4 text-right">Subtotal</th>
                                                    <th className="py-2.5 px-3 w-12 text-center">Aksi</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {cart.map((item, index) => (
                                                    <tr
                                                        key={`${item.id}-${index}`}
                                                        className="hover:bg-slate-50/80 transition-colors"
                                                    >
                                                        <td className="py-3 px-4 text-xs font-mono text-slate-400 text-center">
                                                            {index + 1}
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <div className="font-semibold text-slate-900 leading-snug">
                                                                {item.name}
                                                            </div>
                                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                                <span className="font-mono text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                                                    {item.barcode}
                                                                </span>
                                                                <span className="md:hidden text-[11px] text-slate-500">
                                                                    • {item.supplier?.name || "Vendor"}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 hidden md:table-cell text-xs text-slate-600">
                                                            <div className="font-medium">
                                                                {item.supplier?.name || "-"}
                                                            </div>
                                                            <div className="text-[11px] text-slate-400 font-mono">
                                                                ID #{item.supplier?.no || item.supplier?.id || "-"}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-right font-medium text-slate-700 text-xs">
                                                            {formatRp(item.selling_price)}
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white shadow-xs">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        changeQty(index, item.quantity - 1)
                                                                    }
                                                                    disabled={item.quantity <= 1}
                                                                    className="h-8 w-8 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                                                                >
                                                                    <Minus className="h-3.5 w-3.5" />
                                                                </button>
                                                                <input
                                                                    type="number"
                                                                    min={1}
                                                                    value={item.quantity}
                                                                    onChange={(e) =>
                                                                        changeQty(
                                                                            index,
                                                                            parseInt(e.target.value) || 1,
                                                                        )
                                                                    }
                                                                    onFocus={(e) => e.target.select()}
                                                                    className="h-8 w-14 text-center font-bold text-slate-900 border-x border-slate-300 text-sm focus:outline-none focus:bg-emerald-50/50"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        changeQty(index, item.quantity + 1)
                                                                    }
                                                                    className="h-8 w-8 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
                                                                >
                                                                    <Plus className="h-3.5 w-3.5" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-right font-bold text-slate-900 text-sm">
                                                            {formatRp(item.total_price)}
                                                        </td>
                                                        <td className="py-3 px-3 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => removeItem(index)}
                                                                className="h-7 w-7 inline-flex items-center justify-center rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                                                title="Hapus baris"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Sticky Cart Action Footer */}
                                {cart.length > 0 && (
                                    <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                                        <div className="flex items-center gap-6">
                                            <div>
                                                <span className="text-xs text-slate-500 block">
                                                    Ringkasan Batch
                                                </span>
                                                <span className="text-sm font-semibold text-slate-800">
                                                    {cart.length} Jenis • {totalQty} Pcs
                                                </span>
                                            </div>
                                            <div className="h-8 w-px bg-slate-200 hidden sm:block" />
                                            <div>
                                                <span className="text-xs text-slate-500 block">
                                                    Total Estimasi Nilai
                                                </span>
                                                <span className="text-lg font-bold text-emerald-800">
                                                    {formatRp(totalValue)}
                                                </span>
                                            </div>
                                        </div>

                                        <AlertDialog
                                            open={confirmModalOpen}
                                            onOpenChange={setConfirmModalOpen}
                                        >
                                            <AlertDialogTrigger asChild>
                                                <Button
                                                    type="button"
                                                    disabled={isSubmitting}
                                                    className="w-full sm:w-auto h-11 px-6 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-sm gap-2"
                                                >
                                                    <CheckCircle2 className="h-4 w-4" />
                                                    Simpan Penerimaan Barang
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent className="max-w-md">
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle className="text-lg font-bold text-slate-900">
                                                        Konfirmasi Setor Barang Masuk
                                                    </AlertDialogTitle>
                                                    <AlertDialogDescription className="text-slate-600 text-sm">
                                                        Anda akan menambahkan{" "}
                                                        <strong className="text-slate-900">
                                                            {totalQty} unit
                                                        </strong>{" "}
                                                        ({cart.length} jenis produk) dengan total nilai{" "}
                                                        <strong className="text-slate-900">
                                                            {formatRp(totalValue)}
                                                        </strong>{" "}
                                                        ke stok inventaris toko.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>

                                                {/* Mini Preview in Modal */}
                                                <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-2 text-xs divide-y divide-slate-100 bg-slate-50">
                                                    {cart.map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className="py-1.5 flex items-center justify-between"
                                                        >
                                                            <span className="truncate pr-2 font-medium text-slate-700">
                                                                {item.name}
                                                            </span>
                                                            <span className="shrink-0 font-mono text-slate-900">
                                                                {item.quantity} pcs
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>

                                                <AlertDialogFooter className="mt-4">
                                                    <AlertDialogCancel disabled={isSubmitting}>
                                                        Periksa Lagi
                                                    </AlertDialogCancel>
                                                    <AlertDialogAction
                                                        onClick={handleFinalSubmit}
                                                        disabled={isSubmitting}
                                                        className="bg-emerald-700 hover:bg-emerald-800 text-white"
                                                    >
                                                        {isSubmitting ? "Menyimpan…" : "Ya, Simpan Sekarang"}
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT COLUMN: DESKTOP DAILY HISTORY (4 cols on lg/xl) */}
                        <div className="hidden lg:block lg:col-span-4 xl:col-span-4">
                            <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col h-[calc(100vh-9.5rem)] min-h-[420px] sticky top-4">
                                {/* History Panel Header */}
                                <div className="p-4 border-b border-slate-200 bg-slate-50/80 space-y-2.5 shrink-0">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <History className="h-4 w-4 text-emerald-700" />
                                            <h3 className="font-bold text-sm text-slate-900">
                                                {historyRange === "today"
                                                    ? "Riwayat Setor Hari Ini"
                                                    : historyRange === "7d"
                                                    ? "Riwayat 7 Hari Terakhir"
                                                    : historyRange === "30d"
                                                    ? "Riwayat 30 Hari Terakhir"
                                                    : `Riwayat ${historyDate}`}
                                            </h3>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => fetchHistory(historyRange, historyDate)}
                                            className="h-7 w-7 text-slate-500 hover:text-slate-800"
                                            title="Perbarui Data Riwayat"
                                        >
                                            <RefreshCw
                                                className={`h-3.5 w-3.5 ${
                                                    loadingHistory ? "animate-spin" : ""
                                                }`}
                                            />
                                        </Button>
                                    </div>

                                    <div className="flex items-center justify-between text-xs text-slate-500">
                                        <span>Total: <strong>{history.length}</strong> transaksi</span>
                                        <span>Fisik: <strong>{historyTotalQty}</strong> pcs</span>
                                    </div>

                                    {/* Period selector */}
                                    <div className="grid grid-cols-4 gap-1 bg-slate-200/70 p-0.5 rounded-md">
                                        {(
                                            [
                                                { v: "today", l: "Hari Ini" },
                                                { v: "7d", l: "7 Hari" },
                                                { v: "30d", l: "30 Hari" },
                                                { v: "custom", l: "Tanggal" },
                                            ] as const
                                        ).map((opt) => (
                                            <button
                                                key={opt.v}
                                                type="button"
                                                onClick={() => setHistoryRange(opt.v)}
                                                className={`px-1.5 py-1 rounded text-[11px] font-medium transition-colors ${
                                                    historyRange === opt.v
                                                        ? "bg-white text-slate-900 shadow-2xs"
                                                        : "text-slate-600 hover:text-slate-900"
                                                }`}
                                            >
                                                {opt.l}
                                            </button>
                                        ))}
                                    </div>

                                    {historyRange === "custom" && (
                                        <input
                                            type="date"
                                            value={historyDate}
                                            onChange={(e) => setHistoryDate(e.target.value)}
                                            className="w-full h-8 px-2.5 text-xs rounded-md border border-slate-300 bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                                        />
                                    )}

                                    {/* Search input for history */}
                                    <div className="relative">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Cari nama vendor / produk…"
                                            value={historySearch}
                                            onChange={(e) => setHistorySearch(e.target.value)}
                                            className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-slate-300 bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                                        />
                                    </div>
                                </div>

                                {/* Scrollable History Items */}
                                <ScrollArea className="flex-1 min-h-0 p-3">
                                    {renderHistoryList(
                                        filteredHistory,
                                        loadingHistory,
                                        () => fetchHistory(historyRange, historyDate),
                                        handleRevertHistory,
                                        historyRange === "7d" || historyRange === "30d",
                                    )}
                                </ScrollArea>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}

// ─────────────────────────────────────────────────────────────
// HELPER: RENDER DAILY INBOUND HISTORY LIST
// ─────────────────────────────────────────────────────────────
function renderHistoryList(
    items: any[],
    loading: boolean,
    onRefresh: () => void,
    onRevert: (id: number) => void,
    showDate = false,
) {
    if (loading) {
        return (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
                <RefreshCw className="h-5 w-5 animate-spin text-emerald-600" />
                <span className="text-xs">Memuat riwayat transaksi…</span>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="py-12 px-4 text-center">
                <p className="text-xs text-slate-500 font-medium">
                    Belum ada riwayat transaksi setor hari ini.
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                    Setiap barang yang Anda simpan akan tercatat di panel ini.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2.5">
            {items.map((item) => {
                const createdAt = item.created_at ? new Date(item.created_at) : null;
                const time = createdAt
                    ? createdAt.toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                      })
                    : "-";
                const dateStr =
                    showDate && createdAt
                        ? createdAt.toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                          })
                        : null;

                return (
                    <div
                        key={item.id}
                        className="rounded-lg border border-slate-200 bg-white p-3 hover:border-slate-300 transition-all shadow-2xs group"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 mb-1">
                                    <span className="inline-flex items-center gap-1 font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                                        <Clock className="h-2.5 w-2.5" />
                                        {dateStr ? `${dateStr} ${time}` : time}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-800 truncate">
                                        {item.supplier?.name || "Vendor"}
                                    </span>
                                </div>
                                <h4 className="text-xs font-medium text-slate-900 line-clamp-1">
                                    {item.product?.name || "Produk"}
                                </h4>
                                <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                                    <span>
                                        Qty: <strong className="text-slate-800 font-semibold">{item.supply_quantity}</strong> pcs
                                    </span>
                                    {item.product?.barcode && (
                                        <span className="font-mono text-[10px] text-slate-400">
                                            {item.product.barcode}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons: Print & Revert */}
                            <div className="flex items-center gap-1 shrink-0">
                                <a
                                    href={route(
                                        "backsite.transaction.in.print",
                                        item.id,
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="h-7 w-7 inline-flex items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                                    title="Cetak Bukti Setor"
                                >
                                    <Printer className="h-3.5 w-3.5" />
                                </a>

                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <button
                                            type="button"
                                            className="h-7 w-7 inline-flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                            title="Batalkan / Revert Setoran"
                                        >
                                            <RotateCcw className="h-3.5 w-3.5" />
                                        </button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="text-base font-bold">
                                                Batalkan Setoran Ini?
                                            </AlertDialogTitle>
                                            <AlertDialogDescription className="text-xs text-slate-600">
                                                Tindakan ini akan membatalkan pencatatan masuk untuk{" "}
                                                <strong>{item.product?.name}</strong> sebanyak{" "}
                                                <strong>{item.supply_quantity} pcs</strong> dan mengurangi stok kembali.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Tutup</AlertDialogCancel>
                                            <AlertDialogAction
                                                onClick={() => onRevert(item.id)}
                                                className="bg-rose-600 hover:bg-rose-700 text-white"
                                            >
                                                Ya, Batalkan
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
