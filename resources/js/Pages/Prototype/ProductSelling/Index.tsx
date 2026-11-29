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
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { ScrollArea } from "@/Components/ui/scroll-area";
import CloseSession from "@/Components/ProductSelling/CloseSession/CloseSession";
import HistoryDrawer from "@/Components/ProductSelling/HistoryDrawer";
import FontSizeControl from "@/Components/Prototype/FontSizeControl";
import useSellingLogic from "@/Components/ProductSelling/hooks/useSellingLogic";
import PaymentMethod from "@/Data/Json/PaymentMethod.json";
import { useToast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import axios from "axios";
import {
    AlertCircle,
    ArrowLeft,
    Barcode,
    Check,
    CheckCircle2,
    Coins,
    CreditCard,
    DollarSign,
    History,
    Keyboard,
    Minus,
    Plus,
    Printer,
    QrCode,
    RefreshCw,
    ScanBarcode,
    ScanSearch,
    ShoppingBag,
    ShoppingCart,
    Trash2,
    UserCheck,
    Wallet,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

export default function ProductSellingPrototype({
    session,
    sessions,
    session_id,
    auth,
}: {
    session?: any[];
    sessions?: any[];
    session_id?: any;
    auth: any;
}) {
    const sessionList = session || sessions || [];
    const activeSession = session_id;

    // If no active session, render Session Chooser
    if (!activeSession) {
        return (
            <Authenticated user={auth.user}>
                <Head title="Pilih Sesi Kasir - Prototipe" />
                <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-4 sm:p-6">
                    <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                        <div className="text-center mb-6">
                            <div className="h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-3 text-emerald-700">
                                <ShoppingCart className="h-7 w-7" />
                            </div>
                            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                                Pilih Sesi Kasir
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                Silakan pilih sesi penjualan yang ingin Anda gunakan untuk mulai memproses transaksi POS.
                            </p>
                        </div>

                        <div className="space-y-3">
                            {sessionList.length === 0 ? (
                                <div className="p-6 text-center text-sm text-slate-500 border border-dashed rounded-xl">
                                    Tidak ada sesi kasir aktif yang tersedia.
                                </div>
                            ) : (
                                sessionList.map((s: any) => (
                                    <div
                                        key={s.id}
                                        className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 font-bold group-hover:bg-emerald-100 group-hover:text-emerald-800 transition-colors">
                                                #{s.id}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                                                    {s.name}
                                                </h3>
                                                <p className="text-xs text-slate-500">
                                                    Klik untuk membuka terminal kasir sesi ini
                                                </p>
                                            </div>
                                        </div>
                                        <Link
                                            href={route("prototype.selling.index", s.id)}
                                            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
                                        >
                                            Buka Sesi
                                        </Link>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <Link
                                href={route("prototype.dashboard")}
                                className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Kembali ke Dashboard Prototipe
                            </Link>
                            <FontSizeControl />
                        </div>
                    </div>
                </div>
            </Authenticated>
        );
    }

    return (
        <SellingTerminal
            activeSession={activeSession}
            sessionList={sessionList}
            auth={auth}
        />
    );
}

// ─────────────────────────────────────────────────────────────
// INNER TERMINAL COMPONENT (USES useSellingLogic WITH activeSession)
// ─────────────────────────────────────────────────────────────
function SellingTerminal({
    activeSession,
    sessionList,
    auth,
}: {
    activeSession: any;
    sessionList: any[];
    auth: any;
}) {
    const { toast } = useToast();
    const logic = useSellingLogic(activeSession);

    const {
        barcodeInputRef,
        cart,
        selectedPayment,
        totalPayment,
        amountReceived,
        refund,
        addToCart,
        handleDelete,
        handleQuantityChange,
        handlePaymentMethodChange,
        setAmountReceived,
        refocus,
        formatRupiah,
        onSuccess,
    } = logic;

    // Scanner local buffer & mode
    const [barcodeInput, setBarcodeInput] = useState("");
    const [isScanning, setIsScanning] = useState(false);
    const [keyboardMode, setKeyboardMode] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);

    // Auto-scroll cart to bottom on new item
    const cartScrollRef = useRef<HTMLDivElement>(null);
    const prevCartLen = useRef(cart.length);
    useEffect(() => {
        if (cart.length > prevCartLen.current) {
            cartScrollRef.current?.scrollTo({
                top: cartScrollRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
        prevCartLen.current = cart.length;
    }, [cart.length]);

    // Keyboard shortcut F2 to refocus
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "F2") {
                e.preventDefault();
                refocus();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [refocus]);

    // Handle barcode submit
    const submitBarcode = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const code = barcodeInput.trim();
        if (!code) return;

        if (!/^\d{6,}$/.test(code)) {
            toast({
                title: "Format Barcode Tidak Valid",
                description: "Barcode minimal 6 digit angka.",
                variant: "destructive",
            });
            return;
        }

        if (isScanning) return;
        setIsScanning(true);

        try {
            await addToCart(code);
            setBarcodeInput("");
        } catch (error) {
            // Handled inside useSellingLogic
        } finally {
            setIsScanning(false);
            refocus();
        }
    };

    const isCash = selectedPayment === "1";
    const isQRIS = selectedPayment === "3";
    const isInsufficient = isCash && Number(amountReceived) < Number(totalPayment);
    const totalQty = useMemo(
        () => cart.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0),
        [cart],
    );

    // Fast Cash presets
    const cashPresets = [
        { label: "Uang Pas", amount: totalPayment },
        { label: "Rp 10.000", amount: 10000 },
        { label: "Rp 20.000", amount: 20000 },
        { label: "Rp 50.000", amount: 50000 },
        { label: "Rp 100.000", amount: 100000 },
        { label: "Rp 200.000", amount: 200000 },
    ];

    // Final POS Submission
    const handleFinalTransactionSubmit = async () => {
        if (cart.length === 0) return;
        if (!selectedPayment) {
            toast({
                variant: "destructive",
                title: "Metode Pembayaran Belum Dipilih",
                description: "Silakan pilih metode pembayaran (Tunai / QRIS).",
            });
            return;
        }

        if (isInsufficient) {
            toast({
                variant: "destructive",
                title: "Uang Diterima Kurang",
                description: `Jumlah pembayaran tunai kurang dari total ${formatRupiah(totalPayment)}.`,
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                items: cart,
                payment_method: selectedPayment,
                total_payment: totalPayment,
                amount_received: amountReceived,
                refund: refund,
                session_id: activeSession.id,
            };

            const response = await axios.post(
                route("frontsite.selling.product.store"),
                { data: payload },
            );

            if (response.status === 200) {
                toast({
                    title: "Transaksi Selesai",
                    description: "Penjualan berhasil dicatat ke sistem.",
                    duration: 5000,
                    action: (
                        <a
                            href={route(
                                "backsite.transaction.selling.product.print",
                                response.data.id,
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-slate-900 text-white px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 hover:bg-slate-800"
                        >
                            <Printer className="h-3 w-3" />
                            Cetak Struk
                        </a>
                    ),
                });

                onSuccess();
                setConfirmModalOpen(false);
                refocus();
            }
        } catch (error: any) {
            if (error.response?.status === 422) {
                const validationErrors = error.response.data.errors;
                const msg = Object.values(validationErrors).flat().join(" ");
                toast({
                    title: "Gagal Validasi",
                    description: msg || "Periksa kembali kuantitas dan stok barang.",
                    variant: "destructive",
                });
            } else {
                toast({
                    title: "Transaksi Gagal",
                    description:
                        error.response?.data?.message ??
                        "Terjadi kesalahan saat memproses transaksi.",
                    variant: "destructive",
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Authenticated user={auth.user}>
            <Head title={`Kasir POS - ${activeSession.name}`} />

            <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-100/70">
                {/* ─────────────────────────────────────────────────────────────
                    POS TOP BAR
                ────────────────────────────────────────────────────────────── */}
                <header className="border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        {/* Session & Cashier Info */}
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
                                    <span className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
                                        Terminal Kasir POS
                                    </span>
                                    <Badge className="bg-emerald-700 text-white font-semibold text-xs px-2.5 py-0.5">
                                        {activeSession.name}
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <UserCheck className="h-3 w-3 text-slate-400" />
                                        Kasir: <strong>{auth.user.name}</strong>
                                    </span>
                                    <span>•</span>
                                    <span className="font-mono">
                                        {new Date().toLocaleDateString("id-ID", {
                                            weekday: "short",
                                            day: "numeric",
                                            month: "short",
                                        })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Top Actions: Font Scale, History Drawer & Close Session */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <FontSizeControl />
                            <HistoryDrawer
                                session={sessionList}
                                user_id={auth.user.id}
                            />
                            <CloseSession
                                session_id={activeSession.id}
                                user_id={auth.user.id}
                            />
                        </div>
                    </div>
                </header>

                {/* ─────────────────────────────────────────────────────────────
                    MAIN POS INTERFACE: 2-COLUMN (65% CART/SCANNER + 35% PAYMENT)
                ────────────────────────────────────────────────────────────── */}
                <div className="flex-1 p-3 sm:p-4 lg:p-6">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6 items-start">
                        {/* ══════════════════════════════════════════════════════
                            LEFT COLUMN: SCANNER & CART (7 cols on lg, 8 cols on xl)
                        ══════════════════════════════════════════════════════ */}
                        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                            {/* Fast Scanner Input Bar */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                                <form onSubmit={submitBarcode} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label
                                            htmlFor="pos-barcode-input"
                                            className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
                                        >
                                            <ScanBarcode className="h-4 w-4 text-emerald-700" />
                                            Pemindai Barcode Kasir
                                        </label>
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="inline-flex items-center gap-1 text-slate-500">
                                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                                Siap Scan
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
                                                {keyboardMode
                                                    ? "Keyboard Mode"
                                                    : "Scanner Gun Mode"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="relative flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={refocus}
                                            className="h-11 px-3.5 border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 shrink-0 shadow-2xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                            title="Fokus Ulang Scanner (Tombol F2)"
                                        >
                                            <ScanSearch className="h-4 w-4 text-slate-600" />
                                            <span className="text-xs font-mono font-bold bg-white border border-slate-300/80 px-1 py-0.5 rounded shadow-2xs">F2</span>
                                        </Button>

                                        <div className="relative flex-1">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Barcode className="h-5 w-5 text-slate-400" />
                                            </div>
                                            <input
                                                id="pos-barcode-input"
                                                ref={barcodeInputRef}
                                                type="text"
                                                inputMode={keyboardMode ? "numeric" : "none"}
                                                value={barcodeInput}
                                                onChange={(e) => setBarcodeInput(e.target.value)}
                                                placeholder="Arahkan scanner ke barcode atau ketik angka barcode…"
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
                                                        className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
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
                                            className="h-11 px-5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold shrink-0 shadow-xs cursor-pointer"
                                        >
                                            {isScanning ? (
                                                <RefreshCw className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Plus className="h-4 w-4 mr-1" />
                                            )}
                                            <span>Tambah</span>
                                        </Button>
                                    </div>
                                </form>
                            </div>

                            {/* Cart List Container */}
                            <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col min-h-[420px]">
                                {/* Cart Header */}
                                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <ShoppingCart className="h-4 w-4 text-slate-600" />
                                        <h2 className="text-sm font-bold text-slate-900">
                                            Daftar Pesanan Pembeli
                                        </h2>
                                        <div className="flex items-center gap-1.5 ml-2">
                                            <Badge variant="outline" className="font-semibold text-xs">
                                                {cart.length} Jenis
                                            </Badge>
                                            <Badge variant="secondary" className="font-semibold text-xs">
                                                {totalQty} Pcs
                                            </Badge>
                                        </div>
                                    </div>

                                    {cart.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                logic.setCart([]);
                                                refocus();
                                            }}
                                            className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Reset Keranjang
                                        </button>
                                    )}
                                </div>

                                {/* Cart Stream Content */}
                                {cart.length === 0 ? (
                                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                                        <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                                            <ShoppingBag className="h-8 w-8 stroke-[1.5]" />
                                        </div>
                                        <h3 className="text-sm font-bold text-slate-800 mb-1">
                                            Keranjang Belanja Masih Kosong
                                        </h3>
                                        <p className="text-xs text-slate-500 max-w-sm">
                                            Arahkan scanner ke produk pelanggan untuk memasukkan barang ke keranjang kasir.
                                        </p>
                                    </div>
                                ) : (
                                    <div
                                        ref={cartScrollRef}
                                        className="flex-1 overflow-x-auto overflow-y-auto max-h-[calc(100vh-22rem)]"
                                    >
                                        <table className="w-full text-left border-collapse min-w-[620px]">
                                            <thead className="bg-slate-100/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 sticky top-0 z-10 backdrop-blur-xs">
                                                <tr>
                                                    <th className="py-2.5 px-3 w-12 text-center">No</th>
                                                    <th className="py-2.5 px-3">Produk & Barcode</th>
                                                    <th className="py-2.5 px-3 text-right w-28">Harga Satuan</th>
                                                    <th className="py-2.5 px-3 text-center w-36">Jumlah (Qty)</th>
                                                    <th className="py-2.5 px-3 text-right w-32">Subtotal</th>
                                                    <th className="py-2.5 px-3 text-center w-12">Aksi</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 text-sm">
                                                {cart.map((product: any, index: number) => {
                                                    const isMaxStock =
                                                        product.quantity >= Number(product.stock_quantity);

                                                    return (
                                                        <tr
                                                            key={product.id}
                                                            className="hover:bg-slate-50/80 transition-colors group"
                                                        >
                                                            {/* No */}
                                                            <td className="py-3 px-3 text-center">
                                                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-semibold text-xs">
                                                                    {index + 1}
                                                                </span>
                                                            </td>

                                                            {/* Produk & Barcode */}
                                                            <td className="py-3 px-3">
                                                                <div className="font-bold text-slate-900 leading-snug">
                                                                    {product.name}
                                                                </div>
                                                                <div className="flex items-center gap-2 mt-1">
                                                                    <span className="font-mono text-[11px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200/60">
                                                                        {product.barcode}
                                                                    </span>
                                                                    <span
                                                                        className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${
                                                                            isMaxStock
                                                                                ? "bg-amber-100 text-amber-800 font-semibold"
                                                                                : "text-slate-400"
                                                                        }`}
                                                                    >
                                                                        Sisa: {product.stock_quantity}
                                                                    </span>
                                                                </div>
                                                            </td>

                                                            {/* Harga Satuan */}
                                                            <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 font-medium">
                                                                {formatRupiah(product.selling_price)}
                                                            </td>

                                                            {/* Stepper Qty */}
                                                            <td className="py-3 px-3 text-center">
                                                                <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white shadow-2xs">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleQuantityChange(
                                                                                product.id,
                                                                                product.quantity - 1,
                                                                            )
                                                                        }
                                                                        disabled={product.quantity <= 1}
                                                                        className="h-8 w-8 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer"
                                                                        title="Kurangi 1"
                                                                    >
                                                                        <Minus className="h-3.5 w-3.5" />
                                                                    </button>
                                                                    <input
                                                                        type="number"
                                                                        min={1}
                                                                        max={product.stock_quantity}
                                                                        value={product.quantity}
                                                                        onChange={(e) =>
                                                                            handleQuantityChange(
                                                                                product.id,
                                                                                e.target.value,
                                                                            )
                                                                        }
                                                                        onFocus={(e) => e.target.select()}
                                                                        className="h-8 w-12 text-center font-bold text-slate-900 border-x border-slate-300 text-sm focus:outline-none focus:bg-emerald-50/50"
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleQuantityChange(
                                                                                product.id,
                                                                                product.quantity + 1,
                                                                            )
                                                                        }
                                                                        disabled={isMaxStock}
                                                                        className="h-8 w-8 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer"
                                                                        title="Tambah 1"
                                                                    >
                                                                        <Plus className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </div>
                                                            </td>

                                                            {/* Subtotal */}
                                                            <td className="py-3 px-3 text-right">
                                                                <span className="font-bold text-slate-900 font-mono text-sm">
                                                                    {formatRupiah(product.total_price)}
                                                                </span>
                                                            </td>

                                                            {/* Aksi Hapus */}
                                                            <td className="py-3 px-3 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        handleDelete(product.id);
                                                                        refocus();
                                                                    }}
                                                                    className="h-7 w-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                                                    title="Hapus produk dari keranjang"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* ══════════════════════════════════════════════════════
                            RIGHT COLUMN: PAYMENT COCKPIT (5 cols on lg, 4 cols on xl)
                        ══════════════════════════════════════════════════════ */}
                        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                                    <Wallet className="h-4 w-4 text-emerald-700" />
                                    Pembayaran &amp; Checkout
                                </h3>

                                {/* Hero Grand Total Display */}
                                <div className="rounded-xl bg-slate-900 text-white p-4 sm:p-5 shadow-xs">
                                    <div className="text-xs font-medium text-slate-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                                        <span>Total Tagihan</span>
                                        <span className="text-[11px] font-mono text-emerald-400">
                                            {cart.length} item • {totalQty} pcs
                                        </span>
                                    </div>
                                    <div className="text-2xl sm:text-3xl font-mono font-extrabold text-white tracking-tight">
                                        {formatRupiah(totalPayment)}
                                    </div>
                                </div>

                                {/* Payment Method Switcher */}
                                <div>
                                    <label className="text-xs font-medium text-slate-700 mb-2 block">
                                        Pilih Metode Pembayaran:
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {PaymentMethod.methods.map((method) => {
                                            const isSelected =
                                                selectedPayment === method.id.toString();
                                            return (
                                                <button
                                                    key={method.id}
                                                    type="button"
                                                    onClick={() =>
                                                        handlePaymentMethodChange(
                                                            method.id.toString(),
                                                        )
                                                    }
                                                    className={`relative flex items-center justify-center gap-2 p-3 rounded-lg border text-sm font-semibold transition-all ${
                                                        isSelected
                                                            ? "border-emerald-600 bg-emerald-50 text-emerald-800 shadow-xs"
                                                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                                    }`}
                                                >
                                                    {method.id === 1 ? (
                                                        <Coins className="h-4 w-4" />
                                                    ) : (
                                                        <QrCode className="h-4 w-4" />
                                                    )}
                                                    <span>{method.name}</span>
                                                    {isSelected && (
                                                        <Check className="h-4 w-4 text-emerald-600 absolute top-2 right-2" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Cash Section (When Tunai Selected) */}
                                {isCash && (
                                    <div className="space-y-3 pt-3 border-t border-slate-100">
                                        {/* Amount Received Input */}
                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <label
                                                    htmlFor="amount-received-input"
                                                    className="text-xs font-semibold text-slate-700"
                                                >
                                                    Uang Diterima dari Pelanggan:
                                                </label>
                                                {amountReceived > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setAmountReceived(0)}
                                                        className="text-[11px] text-slate-400 hover:text-slate-600"
                                                    >
                                                        Bersihkan
                                                    </button>
                                                )}
                                            </div>
                                            <div className="relative">
                                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-sm font-bold text-slate-400">
                                                    Rp
                                                </span>
                                                <input
                                                    id="amount-received-input"
                                                    type="number"
                                                    min={0}
                                                    step={1000}
                                                    value={amountReceived === 0 ? "" : amountReceived}
                                                    onChange={(e) =>
                                                        setAmountReceived(
                                                            parseFloat(e.target.value) || 0,
                                                        )
                                                    }
                                                    placeholder="0"
                                                    className="block w-full rounded-lg border-2 border-slate-300 pl-10 pr-3 py-2 text-lg font-mono font-bold text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                                                />
                                            </div>
                                        </div>

                                        {/* Quick Denomination Chips */}
                                        <div>
                                            <span className="text-[11px] text-slate-500 mb-1.5 block">
                                                Nominal Cepat:
                                            </span>
                                            <div className="grid grid-cols-3 gap-1.5">
                                                {cashPresets.map((preset, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() =>
                                                            setAmountReceived(preset.amount)
                                                        }
                                                        className={`px-2 py-1.5 rounded-md text-xs font-semibold border transition-all ${
                                                            amountReceived === preset.amount
                                                                ? "bg-emerald-700 text-white border-emerald-700"
                                                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                                                        }`}
                                                    >
                                                        {preset.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Kembalian / Kurang Status Banner */}
                                        <div
                                            className={`p-3 rounded-lg border text-sm flex items-center justify-between ${
                                                isInsufficient
                                                    ? "bg-rose-50 border-rose-200 text-rose-800"
                                                    : refund > 0
                                                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                                      : "bg-slate-50 border-slate-200 text-slate-800"
                                            }`}
                                        >
                                            <span className="font-semibold text-xs">
                                                {isInsufficient
                                                    ? "Uang Kurang:"
                                                    : refund > 0
                                                      ? "Uang Kembalian:"
                                                      : "Status Bayar:"}
                                            </span>
                                            <span className="font-mono font-bold text-base">
                                                {isInsufficient
                                                    ? formatRupiah(totalPayment - amountReceived)
                                                    : refund > 0
                                                      ? formatRupiah(refund)
                                                      : "Uang Pas"}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* QRIS Info (When QRIS Selected) */}
                                {isQRIS && (
                                    <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg text-xs text-blue-900 space-y-1">
                                        <div className="font-semibold flex items-center gap-1.5">
                                            <QrCode className="h-4 w-4 text-blue-700" />
                                            Pembayaran via QRIS
                                        </div>
                                        <p className="text-slate-600">
                                            Pastikan dana senilai{" "}
                                            <strong>{formatRupiah(totalPayment)}</strong> sudah
                                            berhasil masuk ke rekening kasir sebelum menekan tombol konfirmasi.
                                        </p>
                                    </div>
                                )}

                                {/* Checkout / Submit Button */}
                                <AlertDialog
                                    open={confirmModalOpen}
                                    onOpenChange={setConfirmModalOpen}
                                >
                                    <AlertDialogTrigger asChild>
                                        <Button
                                            type="button"
                                            disabled={
                                                cart.length === 0 ||
                                                !selectedPayment ||
                                                isInsufficient ||
                                                isSubmitting
                                            }
                                            className="w-full h-12 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm gap-2 mt-2"
                                        >
                                            <CheckCircle2 className="h-4 w-4" />
                                            <span>
                                                {isInsufficient
                                                    ? "Uang Belum Cukup"
                                                    : `Proses Pembayaran (${formatRupiah(totalPayment)})`}
                                            </span>
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="max-w-md">
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="text-lg font-bold text-slate-900">
                                                Konfirmasi Selesaikan Transaksi
                                            </AlertDialogTitle>
                                            <AlertDialogDescription className="text-slate-600 text-sm">
                                                Periksa kembali rincian transaksi sebelum menyimpan:
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>

                                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2 text-xs">
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">Total Belanja:</span>
                                                <span className="font-bold text-slate-900">
                                                    {formatRupiah(totalPayment)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">Metode:</span>
                                                <span className="font-semibold text-slate-800">
                                                    {isCash ? "Tunai (Cash)" : "QRIS"}
                                                </span>
                                            </div>
                                            {isCash && (
                                                <>
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Uang Diterima:</span>
                                                        <span className="font-mono text-slate-900">
                                                            {formatRupiah(amountReceived)}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between border-t border-slate-200 pt-1">
                                                        <span className="text-slate-500 font-semibold">
                                                            Kembalian:
                                                        </span>
                                                        <span className="font-mono font-bold text-emerald-800">
                                                            {formatRupiah(refund)}
                                                        </span>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <AlertDialogFooter className="mt-4">
                                            <AlertDialogCancel disabled={isSubmitting}>
                                                Batal
                                            </AlertDialogCancel>
                                            <AlertDialogAction
                                                onClick={handleFinalTransactionSubmit}
                                                disabled={isSubmitting}
                                                className="bg-emerald-700 hover:bg-emerald-800 text-white"
                                            >
                                                {isSubmitting
                                                    ? "Menyimpan…"
                                                    : "Ya, Selesaikan & Cetak"}
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
