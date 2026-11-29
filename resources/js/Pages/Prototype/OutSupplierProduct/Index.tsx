import GrandTotalModal from "@/Components/OutSupplierProductTransaction/GrandTotalModal";
import SupplierStatusBadge from "@/Components/OutSupplierProductTransaction/SupplierStatusBadge";
import FontSizeControl from "@/Components/Prototype/FontSizeControl";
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
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/Components/ui/sheet";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/Components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import {
    ArrowLeft,
    Barcode,
    Building2,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    CircleDollarSign,
    Filter,
    HelpCircle,
    Info,
    Keyboard,
    Lock,
    Minus,
    Package,
    Plus,
    RefreshCw,
    RotateCcw,
    ScanBarcode,
    ScanSearch,
    Search,
    TrendingDown,
    TrendingUp,
    Unlock,
    Users,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

// Plain-language explanations for the three money lanes (issue #84)
const LANE_INFO = {
    hakVendor:
        "Uang bersih yang ditransfer ke vendor. Dihitung dari hasil hitung fisik (manual) barang tersisa, setelah dipotong persentase sumbangan.",
    tercatat:
        "Uang yang seharusnya masuk ke kasir / QRIS berdasarkan catatan transaksi penjualan sistem POS.",
    selisih:
        "Selisih antara hitung fisik barang hilang/kurang dan catatan kasir. Minus = barang kurang/hilang (ditanggung pihak cafe). Plus = kelebihan stok.",
};

const formatRupiah = (num: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    })
        .format(num)
        .replace(/,00$/, ",-");

export default function OutSupplierProductPrototype({ auth }: { auth: any }) {
    const { toast } = useToast();
    const barcodeInputRef = useRef<HTMLInputElement>(null);

    // State
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
    const [stokNyata, setStokNyata] = useState<Record<number, number>>({});
    const [lockedSuppliers, setLockedSuppliers] = useState<
        Record<number, { status: "counting" | "submitted" } | null>
    >({});
    const [soldTodaySupplierIds, setSoldTodaySupplierIds] = useState<Set<number>>(
        new Set(),
    );

    // Filter & Search
    const [supplierSearch, setSupplierSearch] = useState("");
    const [soldTodayOnly, setSoldTodayOnly] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

    // Scanner
    const [barcodeInput, setBarcodeInput] = useState("");
    const [scanLoading, setScanLoading] = useState(false);
    const [keyboardMode, setKeyboardMode] = useState(false);
    const [scannedIds, setScannedIds] = useState<Set<number>>(new Set());

    // Submit state
    const [isSaving, setIsSaving] = useState(false);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);

    const refocus = () => {
        barcodeInputRef.current?.focus();
    };

    // Keyboard shortcut F2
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

    // Fetch suppliers list & today's lock status
    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route("api.out.list"));
            setSuppliers(response.data.data || []);
            setSoldTodaySupplierIds(
                new Set(response.data.sold_today_supplier_ids || []),
            );
        } catch (error) {
            console.error("Gagal memuat daftar vendor:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchLocks = async () => {
        try {
            const res = await axios.get(route("api.out.lock.today"));
            setLockedSuppliers(res.data.data || {});
        } catch (error) {
            console.error("Gagal memuat status kunci vendor:", error);
        }
    };

    useEffect(() => {
        fetchSuppliers();
        fetchLocks();
        refocus();
    }, []);

    // Keep selectedSupplier updated when suppliers list refreshes
    useEffect(() => {
        if (selectedSupplier && suppliers.length > 0) {
            const updated = suppliers.find((s) => s.id === selectedSupplier.id);
            if (updated) setSelectedSupplier(updated);
        }
    }, [suppliers]);

    // Lock & Unlock handlers
    const handleLockSupplier = async () => {
        if (!selectedSupplier) return;
        try {
            const res = await axios.post(
                route("api.out.lock.lock", selectedSupplier.id),
            );
            setLockedSuppliers((prev) => ({
                ...prev,
                [selectedSupplier.id]: res.data.data,
            }));
            toast({
                title: "Vendor Dikunci",
                description: `Sesi hitung stok untuk ${selectedSupplier.name} aktif. Kasir tidak dapat menjual produk vendor ini saat ini.`,
            });
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Mengunci",
                description:
                    err.response?.data?.message ?? "Gagal mengunci vendor.",
            });
            fetchLocks();
        }
    };

    const handleForceUnlock = async () => {
        if (!selectedSupplier) return;
        try {
            await axios.delete(
                route("api.out.lock.unlock", selectedSupplier.id),
            );
            fetchLocks();
            toast({
                title: "Kunci Dibuka",
                description: `Kunci untuk ${selectedSupplier.name} berhasil dilepas.`,
            });
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Membuka Kunci",
                description:
                    err.response?.data?.message ?? "Gagal membuka kunci.",
            });
        }
    };

    // Physical stock count change handlers
    const handleStockChange = (productId: number, val: number) => {
        setStokNyata((prev) => ({
            ...prev,
            [productId]: Math.max(0, val),
        }));
    };

    const handleBarcodeScan = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const code = barcodeInput.trim();
        if (!code) return;

        if (scanLoading) return;
        setScanLoading(true);

        try {
            const res = await axios.get(route("api.product.item", code));
            const p = res.data.transactions;

            if (!p) throw new Error("Produk tidak ditemukan");

            if (!p.is_selling) {
                toast({
                    variant: "destructive",
                    title: "Produk Tidak Aktif",
                    description: `${p.name} tidak aktif dijual.`,
                });
                return;
            }

            const supplier = suppliers.find((s) => s.id === p.supplier.id);
            if (!supplier) {
                toast({
                    variant: "destructive",
                    title: "Vendor Tidak Terdaftar",
                    description: `Vendor untuk ${p.name} tidak ada di daftar hari ini.`,
                });
                return;
            }

            if (lockedSuppliers[supplier.id]?.status === "submitted") {
                toast({
                    variant: "destructive",
                    title: "Vendor Terkunci",
                    description: `${supplier.name} sudah disetorkan, tidak dapat diubah lagi.`,
                });
                return;
            }

            // Switch to supplier automatically
            setSelectedSupplier(supplier);
            setMobileDrawerOpen(false);

            const isFirstScan = !scannedIds.has(p.id);
            const currentVal = stokNyata[p.id] ?? (isFirstScan ? 0 : 0);
            const newVal = isFirstScan ? 1 : currentVal + 1;

            if (isFirstScan) {
                setScannedIds((prev) => new Set(prev).add(p.id));
            }
            setStokNyata((prev) => ({ ...prev, [p.id]: newVal }));

            toast({
                title: "Barang Dipindai (+1)",
                description: `${p.name} — Sisa Fisik: ${newVal} pcs`,
                duration: 1500,
            });

            setBarcodeInput("");
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Barcode Tidak Ditemukan",
                description:
                    error.response?.data?.error ??
                    "Barcode tidak dikenali di katalog sistem.",
            });
        } finally {
            setScanLoading(false);
            refocus();
        }
    };

    // Calculations for the 3 money lanes
    const calculateProductLanes = (p: any, charityRate: number) => {
        const setor = Number(p.initial_quantity) || 0;
        const sisaSistem = Number(p.stock_quantity) || 0;
        const sisaReal = stokNyata[p.id] ?? sisaSistem;
        const harga = parseFloat(p.selling_price) || 0;

        const bruttoReal = (setor - sisaReal) * harga;
        const hakVendor = bruttoReal * (1 - (charityRate || 0) / 100);
        const tercatat = (setor - sisaSistem) * harga;
        const selisih = (sisaReal - sisaSistem) * harga;

        return {
            setor,
            sisaSistem,
            sisaReal,
            harga,
            terjualReal: setor - sisaReal,
            hakVendor,
            tercatat,
            selisih,
        };
    };

    const currentLockStatus = selectedSupplier
        ? lockedSuppliers[selectedSupplier.id]?.status
        : undefined;
    const isSubmitted = currentLockStatus === "submitted";

    // Totals for selected supplier
    const supplierTotals = useMemo(() => {
        if (!selectedSupplier || !selectedSupplier.product) {
            return {
                totalHakVendor: 0,
                totalTercatat: 0,
                totalSelisih: 0,
                totalTerjualReal: 0,
                totalSisaReal: 0,
            };
        }

        return selectedSupplier.product.reduce(
            (acc: any, p: any) => {
                const lane = calculateProductLanes(
                    p,
                    selectedSupplier.charity_rate,
                );
                return {
                    totalHakVendor: acc.totalHakVendor + lane.hakVendor,
                    totalTercatat: acc.totalTercatat + lane.tercatat,
                    totalSelisih: acc.totalSelisih + lane.selisih,
                    totalTerjualReal: acc.totalTerjualReal + lane.terjualReal,
                    totalSisaReal: acc.totalSisaReal + lane.sisaReal,
                };
            },
            {
                totalHakVendor: 0,
                totalTercatat: 0,
                totalSelisih: 0,
                totalTerjualReal: 0,
                totalSisaReal: 0,
            },
        );
    }, [selectedSupplier, stokNyata]);

    // Save reconciliation handler
    const handleSaveReconciliation = async () => {
        if (!selectedSupplier) return;
        setIsSaving(true);
        try {
            const productsPayload = selectedSupplier.product.map((p: any) => ({
                product_id: p.id,
                real_quantity: stokNyata[p.id] ?? p.stock_quantity,
            }));

            const payload = {
                supplier_id: selectedSupplier.id,
                products: productsPayload,
            };

            await axios.post(route("frontsite.out.product.store"), payload);

            fetchLocks();
            fetchSuppliers();
            setConfirmModalOpen(false);

            toast({
                title: "Rekonsiliasi Tersimpan",
                description: `Data pengembalian & bagi hasil untuk ${selectedSupplier.name} berhasil difinalisasi.`,
                duration: 4000,
            });
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Gagal Menyimpan",
                description:
                    error.response?.data?.message ??
                    "Terjadi kesalahan saat menyimpan rekonsiliasi.",
            });
        } finally {
            setIsSaving(false);
        }
    };

    // Filter suppliers
    const filteredSuppliers = useMemo(() => {
        const query = supplierSearch.trim().toLowerCase();
        return suppliers.filter((s: any) => {
            const matchesSearch =
                !query ||
                s.name.toLowerCase().includes(query) ||
                String(s.no).includes(query);
            const matchesSoldToday =
                !soldTodayOnly || soldTodaySupplierIds.has(s.id);
            return matchesSearch && matchesSoldToday;
        });
    }, [suppliers, supplierSearch, soldTodayOnly, soldTodaySupplierIds]);

    return (
        <Authenticated user={auth.user}>
            <Head title="Pengembalian & Bagi Hasil V2 - Prototipe" />

            <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50/70">
                {/* ─────────────────────────────────────────────────────────────
                    HEADER BAR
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
                                        Pengembalian &amp; Bagi Hasil
                                    </h1>
                                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-100 text-xs font-semibold px-2">
                                        Prototipe V2
                                    </Badge>
                                </div>
                                <p className="text-xs text-slate-500">
                                    Rekonsiliasi hitung fisik sisa barang vendor, audit selisih kasir, dan penentuan transfer hak vendor.
                                </p>
                            </div>
                        </div>

                        {/* Top Actions: Font Scale, Grand Total Modal & Refresh */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <FontSizeControl />
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    fetchSuppliers();
                                    fetchLocks();
                                }}
                                className="h-9 gap-1.5 border-slate-300 text-slate-700 bg-white shadow-xs"
                                title="Perbarui Data"
                            >
                                <RefreshCw
                                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                                />
                                <span className="hidden sm:inline">Refresh</span>
                            </Button>

                            <GrandTotalModal formatRupiah={formatRupiah} />
                        </div>
                    </div>
                </header>

                {/* ─────────────────────────────────────────────────────────────
                    FAST SCANNER FOR RETURNED GOODS
                ────────────────────────────────────────────────────────────── */}
                <div className="border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
                    <form onSubmit={handleBarcodeScan} className="flex flex-col sm:flex-row items-center gap-2 max-w-4xl">
                        <div className="relative flex-1 w-full">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <ScanBarcode className="h-4 w-4 text-emerald-600" />
                            </div>
                            <input
                                ref={barcodeInputRef}
                                type="text"
                                inputMode={keyboardMode ? "numeric" : "none"}
                                value={barcodeInput}
                                onChange={(e) => setBarcodeInput(e.target.value)}
                                placeholder="Scan barcode barang kembali untuk langsung menghitung fisik (+1)…"
                                autoComplete="off"
                                disabled={scanLoading}
                                className="block w-full rounded-lg border border-slate-300 pl-9 pr-16 py-2 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 shadow-xs"
                            />
                            <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
                                <kbd className="hidden sm:inline-block rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
                                    Enter ↵
                                </kbd>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                            <Button
                                type="submit"
                                disabled={scanLoading || !barcodeInput.trim()}
                                className="h-9 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs shadow-xs"
                            >
                                {scanLoading ? (
                                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                    <Plus className="h-3.5 w-3.5 mr-1" />
                                )}
                                <span>Hitung Scan</span>
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setKeyboardMode((prev) => !prev)}
                                className="h-9 px-2.5 border-slate-300 text-slate-700 text-xs"
                                title="Ganti Mode Keyboard / Scanner"
                            >
                                <Keyboard className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </form>
                </div>

                {/* ─────────────────────────────────────────────────────────────
                    MAIN WORKSPACE: MASTER-DETAIL SPLIT
                ────────────────────────────────────────────────────────────── */}
                <div className="flex-1 p-3 sm:p-4 lg:p-6">
                    {/* Mobile Vendor Selector Trigger */}
                    <div className="lg:hidden mb-4">
                        <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full h-11 justify-between bg-white border-slate-300"
                                >
                                    <span className="flex items-center gap-2 truncate">
                                        <Users className="h-4 w-4 text-emerald-700" />
                                        <span className="font-semibold text-slate-900">
                                            {selectedSupplier
                                                ? selectedSupplier.name
                                                : "Pilih Vendor / Supplier"}
                                        </span>
                                    </span>
                                    <ChevronDown className="h-4 w-4 text-slate-500" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-[85vw] sm:max-w-sm p-0 flex flex-col">
                                <SheetHeader className="p-4 border-b border-slate-200">
                                    <SheetTitle className="text-sm font-bold flex items-center gap-2">
                                        <Users className="h-4 w-4 text-emerald-700" />
                                        Daftar Vendor ({filteredSuppliers.length})
                                    </SheetTitle>
                                </SheetHeader>
                                <div className="p-3 border-b border-slate-100 bg-slate-50">
                                    <div className="relative mb-2">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Cari vendor…"
                                            value={supplierSearch}
                                            onChange={(e) => setSupplierSearch(e.target.value)}
                                            className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-slate-300 bg-white"
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant={soldTodayOnly ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setSoldTodayOnly((prev) => !prev)}
                                        className={`w-full h-7 text-xs justify-center ${
                                            soldTodayOnly ? "bg-emerald-700 text-white" : ""
                                        }`}
                                    >
                                        <Filter className="h-3 w-3 mr-1" />
                                        Hanya yang Jualan Hari Ini
                                    </Button>
                                </div>
                                <ScrollArea className="flex-1 p-2">
                                    {renderSupplierList(
                                        filteredSuppliers,
                                        selectedSupplier,
                                        lockedSuppliers,
                                        (s) => {
                                            setSelectedSupplier(s);
                                            setMobileDrawerOpen(false);
                                        },
                                    )}
                                </ScrollArea>
                            </SheetContent>
                        </Sheet>
                    </div>

                    {/* Master-Detail Grid */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6 items-start">
                        {/* ══════════════════════════════════════════════════════
                            LEFT SIDEBAR: DESKTOP VENDOR PICKER (4 cols lg, 3 cols xl)
                        ══════════════════════════════════════════════════════ */}
                        <div className="hidden lg:block lg:col-span-4 xl:col-span-3">
                            <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col h-[calc(100vh-14rem)] sticky top-6">
                                {/* Search & Filter Bar */}
                                <div className="p-3 border-b border-slate-200 bg-slate-50/80 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                            <Users className="h-3.5 w-3.5 text-emerald-700" />
                                            Daftar Vendor
                                        </span>
                                        <Badge variant="secondary" className="text-[10px] font-mono px-1.5">
                                            {filteredSuppliers.length} vendor
                                        </Badge>
                                    </div>

                                    <div className="relative">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Cari vendor / nomor…"
                                            value={supplierSearch}
                                            onChange={(e) => setSupplierSearch(e.target.value)}
                                            className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-slate-300 bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                                        />
                                    </div>

                                    <Button
                                        type="button"
                                        variant={soldTodayOnly ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setSoldTodayOnly((prev) => !prev)}
                                        className={`w-full h-7 text-xs justify-center font-medium ${
                                            soldTodayOnly
                                                ? "bg-emerald-700 text-white"
                                                : "text-slate-600 border-slate-200 hover:bg-slate-100"
                                        }`}
                                    >
                                        <Filter className="h-3 w-3 mr-1" />
                                        Hanya Jualan Hari Ini
                                    </Button>
                                </div>

                                {/* Vendor Items List */}
                                <ScrollArea className="flex-1 p-2">
                                    {renderSupplierList(
                                        filteredSuppliers,
                                        selectedSupplier,
                                        lockedSuppliers,
                                        (s) => setSelectedSupplier(s),
                                    )}
                                </ScrollArea>
                            </div>
                        </div>

                        {/* ══════════════════════════════════════════════════════
                            RIGHT PANEL: RECONCILIATION COCKPIT (8 cols lg, 9 cols xl)
                        ══════════════════════════════════════════════════════ */}
                        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
                            {!selectedSupplier ? (
                                <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                                    <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                                        <Building2 className="h-8 w-8 stroke-[1.5]" />
                                    </div>
                                    <h2 className="text-base font-bold text-slate-900 mb-1">
                                        Pilih Vendor untuk Memulai Rekonsiliasi
                                    </h2>
                                    <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
                                        Pilih vendor dari daftar di sisi kiri atau arahkan pemindai barcode pada produk vendor yang dikembalikan.
                                    </p>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto text-left">
                                        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                                            <div className="font-bold text-xs text-slate-800 mb-1">
                                                1. Kunci Vendor
                                            </div>
                                            <p className="text-[11px] text-slate-500">
                                                Kunci sesi agar kasir tidak dapat menjual stok selama proses hitung fisik.
                                            </p>
                                        </div>
                                        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                                            <div className="font-bold text-xs text-slate-800 mb-1">
                                                2. Hitung Sisa Fisik
                                            </div>
                                            <p className="text-[11px] text-slate-500">
                                                Isi sisa nyata produk yang ada di rak/etalase via scan atau stepper.
                                            </p>
                                        </div>
                                        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50">
                                            <div className="font-bold text-xs text-slate-800 mb-1">
                                                3. Simpan Bagi Hasil
                                            </div>
                                            <p className="text-[11px] text-slate-500">
                                                Sistem mengkalkulasi hak vendor dan membukukan selisih cafe.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Vendor Header Card */}
                                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h2 className="text-lg font-bold text-slate-900">
                                                        {selectedSupplier.name}
                                                    </h2>
                                                    <Badge variant="outline" className="font-mono text-xs">
                                                        ID #{selectedSupplier.no || selectedSupplier.id}
                                                    </Badge>
                                                    <SupplierStatusBadge status={currentLockStatus} />
                                                    {selectedSupplier.charity_rate > 0 && (
                                                        <Badge className="bg-amber-100 text-amber-800 border-amber-300 font-semibold text-xs">
                                                            Sumbangan: {selectedSupplier.charity_rate}%
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {selectedSupplier.address || "Alamat tidak tersedia"} • Telp: {selectedSupplier.contact || "-"}
                                                </p>
                                            </div>

                                            {/* Lock / Unlock Controls */}
                                            <div className="flex items-center gap-2">
                                                {currentLockStatus ? (
                                                    !isSubmitted && (
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="h-9 gap-1.5 border-amber-300 text-amber-800 hover:bg-amber-50"
                                                                >
                                                                    <Unlock className="h-3.5 w-3.5" />
                                                                    Buka Kunci Paksa
                                                                </Button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>
                                                                        Buka Kunci Vendor Ini?
                                                                    </AlertDialogTitle>
                                                                    <AlertDialogDescription className="text-xs text-slate-600">
                                                                        Jika kunci dibuka, kasir akan dapat melakukan penjualan produk vendor ini kembali. Pastikan hitung fisik sudah selesai atau ditunda.
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Batal</AlertDialogCancel>
                                                                    <AlertDialogAction
                                                                        onClick={handleForceUnlock}
                                                                        className="bg-amber-600 hover:bg-amber-700 text-white"
                                                                    >
                                                                        Ya, Buka Kunci
                                                                    </AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    )
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={handleLockSupplier}
                                                        className="h-9 gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs shadow-xs"
                                                    >
                                                        <Lock className="h-3.5 w-3.5" />
                                                        Kunci Vendor (Mulai Hitung)
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* ───────────────────────────────────────────────
                                        THE 3 MONEY LANES CARDS (ISSUE #84)
                                    ─────────────────────────────────────────────── */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {/* Lane 1: Hak Vendor (Transfer) */}
                                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 shadow-xs">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                                                    Hak Vendor (Transfer)
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger>
                                                                <Info className="h-3.5 w-3.5 text-emerald-700 opacity-80" />
                                                            </TooltipTrigger>
                                                            <TooltipContent className="max-w-xs text-xs">
                                                                {LANE_INFO.hakVendor}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                </span>
                                                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                                    Fisik Bersih
                                                </span>
                                            </div>
                                            <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-900">
                                                {formatRupiah(supplierTotals.totalHakVendor)}
                                            </div>
                                            <p className="text-[11px] text-emerald-700/90 mt-1">
                                                Terjual real: {supplierTotals.totalTerjualReal} pcs
                                            </p>
                                        </div>

                                        {/* Lane 2: Tercatat Kasir */}
                                        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 shadow-xs">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-bold text-blue-900 flex items-center gap-1">
                                                    Tercatat Kasir POS
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger>
                                                                <Info className="h-3.5 w-3.5 text-blue-700 opacity-80" />
                                                            </TooltipTrigger>
                                                            <TooltipContent className="max-w-xs text-xs">
                                                                {LANE_INFO.tercatat}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                </span>
                                                <span className="text-[10px] font-semibold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded">
                                                    Sistem Kasir
                                                </span>
                                            </div>
                                            <div className="text-xl sm:text-2xl font-bold font-mono text-blue-900">
                                                {formatRupiah(supplierTotals.totalTercatat)}
                                            </div>
                                            <p className="text-[11px] text-blue-700/90 mt-1">
                                                Total uang masuk di laci POS
                                            </p>
                                        </div>

                                        {/* Lane 3: Selisih Cafe (Variance) */}
                                        <div
                                            className={`rounded-xl border p-3.5 shadow-xs ${
                                                supplierTotals.totalSelisih < 0
                                                    ? "border-rose-200 bg-rose-50/60"
                                                    : supplierTotals.totalSelisih > 0
                                                      ? "border-emerald-200 bg-emerald-50/60"
                                                      : "border-slate-200 bg-slate-50/80"
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span
                                                    className={`text-xs font-bold flex items-center gap-1 ${
                                                        supplierTotals.totalSelisih < 0
                                                            ? "text-rose-900"
                                                            : supplierTotals.totalSelisih > 0
                                                              ? "text-emerald-900"
                                                              : "text-slate-800"
                                                    }`}
                                                >
                                                    Selisih (Variance Cafe)
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger>
                                                                <Info className="h-3.5 w-3.5 opacity-80" />
                                                            </TooltipTrigger>
                                                            <TooltipContent className="max-w-xs text-xs">
                                                                {LANE_INFO.selisih}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                </span>
                                                <span
                                                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                                                        supplierTotals.totalSelisih < 0
                                                            ? "bg-rose-100 text-rose-800"
                                                            : supplierTotals.totalSelisih > 0
                                                              ? "bg-emerald-100 text-emerald-800"
                                                              : "bg-slate-200 text-slate-700"
                                                    }`}
                                                >
                                                    {supplierTotals.totalSelisih < 0 ? (
                                                        <>
                                                            <TrendingDown size={11} /> Defisit
                                                        </>
                                                    ) : supplierTotals.totalSelisih > 0 ? (
                                                        <>
                                                            <TrendingUp size={11} /> Surplus
                                                        </>
                                                    ) : (
                                                        "Seimbang"
                                                    )}
                                                </span>
                                            </div>
                                            <div
                                                className={`text-xl sm:text-2xl font-bold font-mono ${
                                                    supplierTotals.totalSelisih < 0
                                                        ? "text-rose-900"
                                                        : supplierTotals.totalSelisih > 0
                                                          ? "text-emerald-900"
                                                          : "text-slate-900"
                                                }`}
                                            >
                                                {formatRupiah(supplierTotals.totalSelisih)}
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-1">
                                                {supplierTotals.totalSelisih < 0
                                                    ? "Kurang fisik (beban cafe)"
                                                    : supplierTotals.totalSelisih > 0
                                                      ? "Kelebihan fisik"
                                                      : "Sesuai catatan sistem"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* ───────────────────────────────────────────────
                                        PRODUCTS COUNTING TABLE
                                    ─────────────────────────────────────────────── */}
                                    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                                        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                                            <span className="text-xs font-bold text-slate-900">
                                                Daftar Produk ({selectedSupplier.product?.length || 0} item)
                                            </span>
                                            <span className="text-[11px] text-slate-500">
                                                Ubah nilai di kolom <strong>Sisa Real (Fisik)</strong>
                                            </span>
                                        </div>

                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left text-xs">
                                                <thead className="bg-slate-50/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                                                    <tr>
                                                        <th className="py-2.5 px-3">Nama Produk &amp; Barcode</th>
                                                        <th className="py-2.5 px-3 text-right">Harga</th>
                                                        <th className="py-2.5 px-3 text-center">Stok Awal</th>
                                                        <th className="py-2.5 px-3 text-center">Sisa POS</th>
                                                        <th className="py-2.5 px-3 text-center w-40">Sisa Real (Fisik)</th>
                                                        <th className="py-2.5 px-3 text-center">Terjual Real</th>
                                                        <th className="py-2.5 px-3 text-right">Hak Vendor</th>
                                                        <th className="py-2.5 px-3 text-right">Tercatat</th>
                                                        <th className="py-2.5 px-3 text-right">Selisih</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {selectedSupplier.product?.map((p: any) => {
                                                        const lane = calculateProductLanes(
                                                            p,
                                                            selectedSupplier.charity_rate,
                                                        );
                                                        const hasVariance = lane.selisih !== 0;

                                                        return (
                                                            <tr
                                                                key={p.id}
                                                                className="hover:bg-slate-50/80 transition-colors"
                                                            >
                                                                {/* Name & Barcode */}
                                                                <td className="py-3 px-3">
                                                                    <div className="font-semibold text-slate-900">
                                                                        {p.name}
                                                                    </div>
                                                                    <div className="font-mono text-[10px] text-slate-400">
                                                                        {p.barcode || "-"}
                                                                    </div>
                                                                </td>

                                                                {/* Unit Price */}
                                                                <td className="py-3 px-3 text-right font-medium text-slate-700">
                                                                    {formatRupiah(lane.harga)}
                                                                </td>

                                                                {/* Stok Awal */}
                                                                <td className="py-3 px-3 text-center font-medium text-slate-600">
                                                                    {lane.setor}
                                                                </td>

                                                                {/* Sisa Sistem */}
                                                                <td className="py-3 px-3 text-center font-medium text-slate-600 bg-slate-50/50">
                                                                    {lane.sisaSistem}
                                                                </td>

                                                                {/* Sisa Real (Interactive Stepper) */}
                                                                <td className="py-3 px-3 text-center">
                                                                    <div className="inline-flex flex-col items-center gap-1">
                                                                        <div className="inline-flex items-center border border-slate-300 rounded-md overflow-hidden bg-white shadow-2xs">
                                                                            <button
                                                                                type="button"
                                                                                disabled={isSubmitted || lane.sisaReal <= 0}
                                                                                onClick={() =>
                                                                                    handleStockChange(
                                                                                        p.id,
                                                                                        lane.sisaReal - 1,
                                                                                    )
                                                                                }
                                                                                className="h-7 w-7 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                                                                            >
                                                                                <Minus className="h-3 w-3" />
                                                                            </button>
                                                                            <input
                                                                                type="number"
                                                                                min={0}
                                                                                disabled={isSubmitted}
                                                                                value={lane.sisaReal}
                                                                                onChange={(e) =>
                                                                                    handleStockChange(
                                                                                        p.id,
                                                                                        parseInt(e.target.value) || 0,
                                                                                    )
                                                                                }
                                                                                onFocus={(e) => e.target.select()}
                                                                                className="h-7 w-12 text-center font-bold text-slate-900 border-x border-slate-300 text-xs focus:outline-none focus:bg-emerald-50/50"
                                                                            />
                                                                            <button
                                                                                type="button"
                                                                                disabled={isSubmitted}
                                                                                onClick={() =>
                                                                                    handleStockChange(
                                                                                        p.id,
                                                                                        lane.sisaReal + 1,
                                                                                    )
                                                                                }
                                                                                className="h-7 w-7 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                                                                            >
                                                                                <Plus className="h-3 w-3" />
                                                                            </button>
                                                                        </div>
                                                                        {/* Quick preset pills */}
                                                                        {!isSubmitted && (
                                                                            <div className="flex items-center gap-1">
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => handleStockChange(p.id, 0)}
                                                                                    className="text-[9px] text-slate-500 hover:text-slate-800 underline"
                                                                                >
                                                                                    Habis (0)
                                                                                </button>
                                                                                <span className="text-slate-300">•</span>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => handleStockChange(p.id, lane.sisaSistem)}
                                                                                    className="text-[9px] text-slate-500 hover:text-slate-800 underline"
                                                                                >
                                                                                    Sesuai POS
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </td>

                                                                {/* Terjual Real */}
                                                                <td className="py-3 px-3 text-center font-bold text-slate-800">
                                                                    {lane.terjualReal}
                                                                </td>

                                                                {/* Hak Vendor */}
                                                                <td className="py-3 px-3 text-right font-bold text-emerald-900">
                                                                    {formatRupiah(lane.hakVendor)}
                                                                </td>

                                                                {/* Tercatat */}
                                                                <td className="py-3 px-3 text-right font-medium text-slate-600">
                                                                    {formatRupiah(lane.tercatat)}
                                                                </td>

                                                                {/* Selisih */}
                                                                <td
                                                                    className={`py-3 px-3 text-right font-mono font-bold ${
                                                                        lane.selisih < 0
                                                                            ? "text-rose-600"
                                                                            : lane.selisih > 0
                                                                              ? "text-emerald-600"
                                                                              : "text-slate-400"
                                                                    }`}
                                                                >
                                                                    {formatRupiah(lane.selisih)}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>

                                        {/* Action Footer */}
                                        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                                            <div className="text-xs text-slate-500">
                                                {isSubmitted ? (
                                                    <span className="font-semibold text-emerald-700 flex items-center gap-1.5">
                                                        <CheckCircle2 className="h-4 w-4" />
                                                        Vendor ini telah disubmit dan terkunci permanen untuk hari ini.
                                                    </span>
                                                ) : (
                                                    <span>
                                                        Pastikan seluruh sisa fisik telah dihitung akurat sebelum menekan simpan.
                                                    </span>
                                                )}
                                            </div>

                                            {!isSubmitted && (
                                                <AlertDialog
                                                    open={confirmModalOpen}
                                                    onOpenChange={setConfirmModalOpen}
                                                >
                                                    <AlertDialogTrigger asChild>
                                                        <Button
                                                            type="button"
                                                            disabled={isSaving}
                                                            className="w-full sm:w-auto h-11 px-6 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm gap-2"
                                                        >
                                                            <CheckCircle2 className="h-4 w-4" />
                                                            Simpan Rekonsiliasi &amp; Transfer
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent className="max-w-md">
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle className="text-base font-bold text-slate-900">
                                                                Konfirmasi Rekonsiliasi {selectedSupplier.name}
                                                            </AlertDialogTitle>
                                                            <AlertDialogDescription className="text-xs text-slate-600 space-y-2">
                                                                <p>
                                                                    Tindakan ini akan mengunci status rekonsiliasi vendor ini. Hak transfer yang akan dibukukan adalah:
                                                                </p>
                                                                <div className="p-3 bg-slate-100 rounded-lg text-slate-900 font-mono font-bold text-base text-center my-2">
                                                                    {formatRupiah(supplierTotals.totalHakVendor)}
                                                                </div>
                                                                <p className="text-[11px] text-slate-500">
                                                                    Selisih cafe sebesar <strong>{formatRupiah(supplierTotals.totalSelisih)}</strong> akan dicatat secara otomatis.
                                                                </p>
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel disabled={isSaving}>
                                                                Periksa Ulang
                                                            </AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={handleSaveReconciliation}
                                                                disabled={isSaving}
                                                                className="bg-emerald-700 hover:bg-emerald-800 text-white"
                                                            >
                                                                {isSaving ? "Menyimpan…" : "Ya, Simpan & Kunci"}
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}

// ─────────────────────────────────────────────────────────────
// HELPER: RENDER SUPPLIER DIRECTORY LIST
// ─────────────────────────────────────────────────────────────
function renderSupplierList(
    suppliers: any[],
    selectedSupplier: any,
    lockedSuppliers: Record<number, any>,
    onSelect: (supplier: any) => void,
) {
    if (suppliers.length === 0) {
        return (
            <div className="p-6 text-center text-xs text-slate-400">
                Tidak ada vendor yang cocok dengan filter.
            </div>
        );
    }

    return (
        <div className="space-y-1">
            {suppliers.map((supplier) => {
                const isSelected = selectedSupplier?.id === supplier.id;
                const lock = lockedSuppliers[supplier.id]?.status;

                return (
                    <button
                        key={supplier.id}
                        type="button"
                        onClick={() => onSelect(supplier)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-center justify-between gap-2 ${
                            isSelected
                                ? "bg-emerald-50/80 border-emerald-500 shadow-2xs font-semibold text-emerald-950"
                                : "border-slate-100 bg-white hover:bg-slate-50 hover:border-slate-200 text-slate-700"
                        }`}
                    >
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] text-slate-400">
                                    #{supplier.no || supplier.id}
                                </span>
                                <span className="text-xs truncate font-medium">
                                    {supplier.name}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                                <span>{supplier.product?.length || 0} produk</span>
                                {supplier.charity_rate > 0 && (
                                    <span>• Sumb: {supplier.charity_rate}%</span>
                                )}
                            </div>
                        </div>

                        <div className="shrink-0">
                            {lock ? (
                                <SupplierStatusBadge status={lock} size="sm" />
                            ) : (
                                <ChevronRight className="h-4 w-4 text-slate-300" />
                            )}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
