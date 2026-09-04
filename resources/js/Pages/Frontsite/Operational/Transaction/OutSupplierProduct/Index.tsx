import BarcodeReturnCard from "@/Components/OutSupplierProductTransaction/BarcodeReturnCard";
import GrandTotalModal from "@/Components/OutSupplierProductTransaction/GrandTotalModal";
import LaneSummaryCard from "@/Components/OutSupplierProductTransaction/LaneSummaryCard";
import StockCounterInput from "@/Components/OutSupplierProductTransaction/StockCounterInput";
import SupplierStatusBadge from "@/Components/OutSupplierProductTransaction/SupplierStatusBadge";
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
import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { Separator } from "@/Components/ui/separator";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/Components/ui/sheet";
import { Skeleton } from "@/Components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/Components/ui/tooltip";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Head } from "@inertiajs/react";
import axios from "axios";
import {
    ChevronDown,
    ChevronRight,
    Filter,
    Info,
    Lock,
    Minus,
    Search,
    TrendingDown,
    TrendingUp,
    Unlock,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Plain-language explanations for the three money lanes (issue #84),
// surfaced via tooltip everywhere the lane appears instead of only living in
// code comments. Labels themselves stay exactly as-is per product decision —
// only these explanations are new.
const LANE_INFO = {
    hakVendor:
        "Uang yang ditransfer ke vendor. Dihitung dari hasil hitung fisik (manual) barang tersisa, setelah dipotong sumbangan.",
    tercatat:
        "Uang yang seharusnya sudah masuk ke laci kas / QRIS, berdasarkan catatan sistem penjualan (bukan hitung fisik).",
    selisih:
        "Selisih antara hitung fisik dan catatan sistem. Minus = barang hilang/kurang tercatat (ditanggung cafe, bukan vendor). Plus = ada kelebihan stok.",
};

function varianceDirection(amount: number): "up" | "down" | "flat" {
    if (amount < 0) return "down";
    if (amount > 0) return "up";
    return "flat";
}

function VarianceIcon({ amount }: { amount: number }) {
    const direction = varianceDirection(amount);
    if (direction === "down") return <TrendingDown size={14} />;
    if (direction === "up") return <TrendingUp size={14} />;
    return <Minus size={14} />;
}

/**
 * One row in the supplier picker — shared between the desktop sidebar and
 * the mobile Sheet, both of which live in this same file and pass identical
 * props, so this stays a same-file helper rather than a separate component
 * file.
 */
function SupplierListItem({
    supplier,
    selected,
    lockStatus,
    onSelect,
}: {
    supplier: any;
    selected: boolean;
    lockStatus: "counting" | "submitted" | null | undefined;
    onSelect: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onSelect}
            className={cn(
                "flex w-full min-h-[44px] items-center justify-between gap-2 border-b px-3 py-3 text-left transition",
                selected
                    ? "bg-accent text-accent-foreground font-semibold"
                    : "hover:bg-accent/50",
            )}
        >
            <span className="flex min-w-0 items-center gap-2">
                <span className="w-6 shrink-0 text-right font-mono text-xs text-muted-foreground">
                    {supplier.no}
                </span>
                <span className="truncate">{supplier.name}</span>
            </span>
            {lockStatus ? (
                <SupplierStatusBadge status={lockStatus} size="sm" />
            ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
        </button>
    );
}

function SupplierListSkeleton() {
    return (
        <div className="flex flex-col gap-2 p-3">
            {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-11 w-full rounded-md" />
            ))}
        </div>
    );
}

function LaneHeaderLabel({ label, info }: { label: string; info: string }) {
    return (
        <span className="inline-flex items-center gap-1">
            {label}
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Info size={12} className="shrink-0 opacity-60" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[260px]">
                        {info}
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </span>
    );
}

export default function Index({ auth }) {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [stokNyata, setStokNyata] = useState({});
    const [supplierSheetOpen, setSupplierSheetOpen] = useState(false);

    /**
     * Lock map loaded from DB on mount (issue #87).
     *
     * Shape: { [supplier_id]: { status: 'counting' | 'submitted', locked_by } }
     *
     * The old useState({}) was browser-only: Cashier 2 had their own empty
     * map and could keep selling a vendor's products while a different
     * petugas was counting stock. Now the map is the DB's truth, shared
     * across sessions. Only a DB row can block another session.
     */
    const [lockedSuppliers, setLockedSuppliers] = useState<Record<number, { status: "counting" | "submitted" } | null>>({});

    /**
     * Vendor picker search + "jualan hari ini" filter.
     *
     * `soldTodaySupplierIds` comes from apiGetList's `sold_today_supplier_ids`
     * field, which is derived server-side from today's actual
     * ProductSellingTransaction rows — deliberately not from
     * Product.stock_quantity, which only resets on that vendor's own Setor
     * Barang day and would be stale for a vendor who sold today off
     * yesterday's deposit.
     */
    const [supplierSearch, setSupplierSearch] = useState("");
    const [soldTodayOnly, setSoldTodayOnly] = useState(false);
    const [soldTodaySupplierIds, setSoldTodaySupplierIds] = useState<Set<number>>(new Set());

    /**
     * Barcode scanning for "barang kembali" counting (issue: add scanner
     * support to Pengembalian & Bagi Hasil, same concept as Setor Barang).
     *
     * Unlike Setor Barang this page has no cart to build — a scan writes
     * straight into the existing per-product `stokNyata` hand-count. A
     * product's FIRST scan resets its "Sisa Real" to 0 and starts counting
     * up from there (even if it already had a manual value) - product
     * decision: scanning is a from-scratch physical count, not an
     * adjustment on top of the default (Sisa Sistem). `scannedIds` is what
     * remembers "has this product been scanned at least once yet".
     */
    const [scannedIds, setScannedIds] = useState<Set<number>>(new Set());
    const [scanLoading, setScanLoading] = useState(false);
    const barcodeInputRef = useRef<{ focus: () => void }>(null);
    const refocusBarcode = () => barcodeInputRef.current?.focus();

    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route("api.out.list"));
            setSuppliers(response.data.data);
            setSoldTodaySupplierIds(
                new Set(response.data.sold_today_supplier_ids ?? []),
            );
        } catch (error) {
            console.error("Error fetching list:", error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Load today's lock map from the DB on mount.
     *
     * Without this the page would always open with an empty map and the
     * petugas would see unlocked vendors even when another session already
     * acquired a counting lock.
     */
    const fetchLocks = async () => {
        try {
            const res = await axios.get(route("api.out.lock.today"));
            setLockedSuppliers(res.data.data ?? {});
        } catch (err) {
            console.error("Error fetching locks:", err);
        }
    };

    /**
     * Acquire a counting lock for the selected supplier.
     *
     * The lock is written to the DB here so it immediately blocks Cashier 2
     * from selling this vendor's products on the same session or any other.
     */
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
        } catch (err) {
            const msg =
                err.response?.data?.message ??
                "Gagal mengunci vendor. Coba lagi.";
            alert(msg);
            // Refresh the lock map in case another session beat us to it.
            fetchLocks();
        }
    };

    /**
     * Force-unlock a stuck counting lock. Confirmed with an AlertDialog
     * before firing — this is a real state change (another session can start
     * selling this vendor's products again) that previously had zero
     * confirmation.
     */
    const handleForceUnlock = async () => {
        if (!selectedSupplier) return;
        try {
            await axios.delete(
                route("api.out.lock.unlock", selectedSupplier.id),
            );
            fetchLocks();
        } catch (err) {
            alert(err.response?.data?.message ?? "Gagal membuka kunci.");
        }
    };

    // ------------------------------
    // STOCK CHANGE HANDLERS
    // ------------------------------
    const handleChange = (id, value) => {
        setStokNyata((prev) => ({ ...prev, [id]: Number(value) }));
    };

    const decrementStock = (id) => {
        setStokNyata((prev) => {
            const current =
                prev[id] ??
                selectedSupplier?.product?.find((p) => p.id === id)
                    ?.stock_quantity ??
                0;

            return { ...prev, [id]: Math.max(current - 1, 0) };
        });
    };

    const incrementStock = (id) => {
        setStokNyata((prev) => {
            const current =
                prev[id] ??
                selectedSupplier?.product?.find((p) => p.id === id)
                    ?.stock_quantity ??
                0;

            return { ...prev, [id]: current + 1 };
        });
    };

    /**
     * Handles one barcode scan/manual-entry submit from BarcodeReturnCard.
     *
     * Reuses the same generic `api.product.item` lookup Setor Barang uses.
     * Resolves the scanned product's OWN supplier and switches to it
     * automatically (product decision — the petugas doesn't have to
     * pre-select a vendor before scanning), then bumps that product's
     * "Sisa Real" count by 1. Throws on every rejection path so
     * BarcodeReturnCard's inline error state and refocus-on-finally both
     * still fire, exactly like Setor Barang's fetchProductByBarcode.
     */
    const handleBarcodeScan = async (barcode: string) => {
        setScanLoading(true);
        try {
            const res = await axios.get(route("api.product.item", barcode));
            const p = res.data.transactions;

            if (!p.is_selling) {
                toast({
                    variant: "destructive",
                    title: "Produk tidak aktif",
                    description: `${p.name} sedang tidak aktif dijual, tidak bisa dihitung pengembalian.`,
                    duration: 2500,
                });
                throw Object.assign(new Error("product not selling"), { handled: true });
            }

            const supplier = suppliers.find((s: any) => s.id === p.supplier.id);
            if (!supplier) {
                toast({
                    variant: "destructive",
                    title: "Vendor tidak ditemukan",
                    description: `Vendor untuk ${p.name} tidak ada di daftar hari ini.`,
                    duration: 2500,
                });
                throw Object.assign(new Error("supplier not found"), { handled: true });
            }

            const productInList = supplier.product.find((sp: any) => sp.id === p.id);
            if (!productInList) {
                toast({
                    variant: "destructive",
                    title: "Produk tidak tersedia",
                    description: `${p.name} tidak ada di daftar pengembalian vendor ini hari ini.`,
                    duration: 2500,
                });
                throw Object.assign(new Error("product not in supplier list"), { handled: true });
            }

            if (lockedSuppliers[supplier.id]?.status === "submitted") {
                toast({
                    variant: "destructive",
                    title: "Vendor terkunci",
                    description: `${supplier.name} sudah disetorkan, tidak bisa diubah lagi.`,
                    duration: 2500,
                });
                throw Object.assign(new Error("supplier submitted"), { handled: true });
            }

            setSelectedSupplier(supplier);
            setSupplierSheetOpen(false);

            const isFirstScan = !scannedIds.has(p.id);
            const newVal = isFirstScan ? 1 : (stokNyata[p.id] ?? 0) + 1;

            if (isFirstScan) {
                setScannedIds((prev) => new Set(prev).add(p.id));
            }
            setStokNyata((prev) => ({ ...prev, [p.id]: newVal }));

            toast({
                title: "Ditambahkan",
                description: `${p.name} — Sisa Real: ${newVal}`,
                duration: 1000,
            });
        } catch (error: any) {
            // Rejections already toasted above (product inactive, wrong
            // vendor, not in today's list, vendor submitted) are tagged
            // `handled` so they don't also get the generic "not found"
            // toast meant for lookup failures (404 / network error).
            if (!error?.handled) {
                toast({
                    variant: "destructive",
                    title: "Barang tidak ditemukan",
                    description: error?.response?.data?.error ?? "Barcode tidak dikenali. Coba lagi.",
                    duration: 2000,
                });
            }
            throw error;
        } finally {
            setScanLoading(false);
        }
    };

    // ------------------------------
    // SUMMARY CALCULATIONS
    // ------------------------------
    // The three money lanes (issue #84). They are kept apart on purpose:
    //   hakVendor  = (setor - sisa_real) x harga x (1 - charity_rate)
    //                everything gone from the display case, counted by hand.
    //                This is what gets transferred.
    //   tercatat   = (setor - sisa_sistem) x harga
    //                only the rung-up sales, i.e. money that reached the till.
    //   selisih    = (sisa_real - sisa_sistem) x harga
    //                negative = short, positive = surplus. The cafe carries it,
    //                not the vendor.
    // These must mirror calculateMoneyLanes() in
    // OutSupplierProductTransactionController; the backend is the source of
    // truth for what is stored, this is the preview the cashier reads.
    const calculateProductLanes = (p, charityRate) => {
        const setor = p.initial_quantity ?? 0;
        const sisaSistem = p.stock_quantity ?? 0;
        const sisaReal = stokNyata[p.id] ?? sisaSistem;
        const harga = parseFloat(p.selling_price ?? 0);

        const bruttoReal = (setor - sisaReal) * harga;

        return {
            hakVendor: bruttoReal * (1 - charityRate / 100),
            bruttoReal,
            tercatat: (setor - sisaSistem) * harga,
            selisih: (sisaReal - sisaSistem) * harga,
        };
    };

    const emptyTotals = {
        totalHakVendor: 0,
        totalBruttoReal: 0,
        totalTercatat: 0,
        totalSelisih: 0,
    };

    const calculateTotals = (supplier) => {
        if (!supplier) return { ...emptyTotals };

        return supplier.product.reduce((acc, p) => {
            const lane = calculateProductLanes(p, supplier.charity_rate);

            return {
                totalHakVendor: acc.totalHakVendor + lane.hakVendor,
                totalBruttoReal: acc.totalBruttoReal + lane.bruttoReal,
                totalTercatat: acc.totalTercatat + lane.tercatat,
                totalSelisih: acc.totalSelisih + lane.selisih,
            };
        }, { ...emptyTotals });
    };


    // ------------------------------
    // SUBMIT HANDLER
    // ------------------------------
    const handleSaveAndPrint = async () => {
        if (!selectedSupplier) return alert("Pilih supplier terlebih dahulu");

        try {
            // Only the hand count is sent. Quantities and all four money lanes
            // are derived server-side from the product snapshot (issue #84) so
            // the browser cannot dictate what the vendor is paid.
            const productsPayload = selectedSupplier.product.map((p) => ({
                product_id: p.id,
                real_quantity: stokNyata[p.id] ?? p.stock_quantity,
            }));

            const payload = {
                supplier_id: selectedSupplier.id,
                products: productsPayload,
            };

            await axios.post(route("frontsite.out.product.store"), payload);

            // The backend promotes the lock to 'submitted' automatically.
            // Refresh the local map so the UI reflects the new status.
            fetchLocks();

            alert("Data berhasil disimpan!");
        } catch (err) {
            console.error(err);
            alert("Gagal menyimpan data!");
        }
    };

    const formatRupiah = (num) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(num);

    const totals = calculateTotals(selectedSupplier);
    const currentLockStatus = selectedSupplier
        ? lockedSuppliers[selectedSupplier.id]?.status
        : undefined;
    const isSubmitted = currentLockStatus === "submitted";

    useEffect(() => {
        fetchSuppliers();
        fetchLocks();
        refocusBarcode();
    }, []);

    // Search/filter only decide which rows show in the picker — the barcode
    // scanner (handleBarcodeScan) always resolves against the full
    // `suppliers` array, never this derived list, so an active search/filter
    // can never block a scan.
    const filteredSuppliers = suppliers.filter((s: any) => {
        const query = supplierSearch.trim().toLowerCase();
        const matchesSearch =
            !query ||
            s.name.toLowerCase().includes(query) ||
            String(s.no).includes(query);
        const matchesSoldToday =
            !soldTodayOnly || soldTodaySupplierIds.has(s.id);
        return matchesSearch && matchesSoldToday;
    });

    const supplierToolbar = (
        <div className="flex items-center gap-2 border-b p-3">
            <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Cari nama vendor…"
                    value={supplierSearch}
                    onChange={(e) => setSupplierSearch(e.target.value)}
                    className="h-9 pl-8"
                />
            </div>
            <Button
                type="button"
                variant={soldTodayOnly ? "default" : "outline"}
                size="sm"
                className={cn(
                    "h-9 shrink-0 gap-1.5",
                    soldTodayOnly && "bg-primary text-primary-foreground",
                )}
                onClick={() => setSoldTodayOnly((prev) => !prev)}
                title="Filter vendor yang hari ini jualan"
            >
                <Filter size={14} />
                Jualan Hari Ini
            </Button>
        </div>
    );

    const supplierListContent = loading ? (
        <SupplierListSkeleton />
    ) : filteredSuppliers.length === 0 ? (
        <div className="p-6 text-center text-sm text-muted-foreground">
            Vendor tidak ditemukan.
        </div>
    ) : (
        filteredSuppliers.map((supplier: any) => (
            <SupplierListItem
                key={supplier.id}
                supplier={supplier}
                selected={selectedSupplier?.id === supplier.id}
                lockStatus={lockedSuppliers[supplier.id]?.status}
                onSelect={() => {
                    setSelectedSupplier(supplier);
                    setSupplierSheetOpen(false);
                }}
            />
        ))
    );

    return (
        <Authenticated user={auth.user}>
            <Head title="Pengembalian & Bagi Hasil" />
            <section className="p-2">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-4 p-2 sm:p-4">
                        {/* ---------------- Page header ---------------- */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h1 className="text-xl font-bold text-primary sm:text-2xl">
                                    Pengembalian &amp; Bagi Hasil
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Hitung sisa stok fisik vendor setiap hari —
                                    sistem otomatis menghitung uang yang perlu
                                    ditransfer.
                                </p>
                            </div>
                            <GrandTotalModal formatRupiah={formatRupiah} />
                        </div>

                        {/* ---------------- Barcode scan (barang kembali) ---------------- */}
                        <BarcodeReturnCard
                            barcodeInputRef={barcodeInputRef}
                            onBarcodeSubmit={handleBarcodeScan}
                            loading={scanLoading}
                            refocus={refocusBarcode}
                        />

                        {/* ---------------- Mobile vendor picker ---------------- */}
                        <div className="lg:hidden">
                            <Sheet
                                open={supplierSheetOpen}
                                onOpenChange={setSupplierSheetOpen}
                            >
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-11 w-full justify-between"
                                    onClick={() => setSupplierSheetOpen(true)}
                                >
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span className="truncate">
                                            {selectedSupplier
                                                ? selectedSupplier.name
                                                : "Pilih Vendor"}
                                        </span>
                                        {selectedSupplier && (
                                            <SupplierStatusBadge
                                                status={currentLockStatus}
                                                size="sm"
                                            />
                                        )}
                                    </span>
                                    <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
                                </Button>
                                <SheetContent side="left" className="w-[85vw] p-0 sm:max-w-sm">
                                    <SheetHeader className="p-4 pb-2">
                                        <SheetTitle>Pilih Vendor</SheetTitle>
                                    </SheetHeader>
                                    {supplierToolbar}
                                    <ScrollArea className="h-[calc(100dvh-72px-57px)]">
                                        {supplierListContent}
                                    </ScrollArea>
                                </SheetContent>
                            </Sheet>
                        </div>

                        {/* ---------------- Body ---------------- */}
                        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[280px_1fr] lg:gap-6">
                            {/* Sidebar (desktop only) */}
                            <Card className="hidden lg:sticky lg:top-4 lg:block lg:self-start">
                                <CardContent className="p-0">
                                    {/* Radix ScrollArea's Viewport is h-full, which only
                                        resolves against a DEFINITE height on Root — max-h
                                        alone leaves height auto, so the list just grows and
                                        gets silently clipped by overflow-hidden instead of
                                        scrolling. Needs an explicit h-*, same as the mobile
                                        Sheet's ScrollArea above. This also decouples the
                                        sidebar's height from the detail panel's (it's sized
                                        off the viewport, not off its grid sibling). */}
                                    {supplierToolbar}
                                    <ScrollArea className="h-[calc(100dvh-140px-57px)]">
                                        {supplierListContent}
                                    </ScrollArea>
                                </CardContent>
                            </Card>

                            {/* Detail panel */}
                            <div>
                                {selectedSupplier ? (
                                    <Card className="shadow-sm">
                                        <CardContent className="p-4">
                                            {/* Header */}
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h2 className="text-xl font-bold text-primary">
                                                            {selectedSupplier.name}
                                                        </h2>
                                                        <SupplierStatusBadge
                                                            status={currentLockStatus}
                                                        />
                                                    </div>
                                                    <p className="mb-1 text-sm text-muted-foreground">
                                                        {selectedSupplier.address} —{" "}
                                                        {selectedSupplier.contact}
                                                    </p>
                                                </div>

                                                {/* Lock controls (issue #87) */}
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {currentLockStatus ? (
                                                        !isSubmitted && (
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button
                                                                        variant="outline"
                                                                        className="flex h-11 items-center gap-1 border-orange-400 px-4 text-orange-600"
                                                                    >
                                                                        <Unlock size={14} />
                                                                        Buka Paksa
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>
                                                                            Buka kunci paksa?
                                                                        </AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Yakin ingin membuka kunci
                                                                            paksa? Vendor lain bisa
                                                                            mulai menjual lagi.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>
                                                                            Batal
                                                                        </AlertDialogCancel>
                                                                        <AlertDialogAction
                                                                            onClick={handleForceUnlock}
                                                                        >
                                                                            Ya, Buka Paksa
                                                                        </AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        )
                                                    ) : (
                                                        <Button
                                                            variant="outline"
                                                            onClick={handleLockSupplier}
                                                            className="flex h-11 items-center gap-1 border-amber-400 px-4 text-amber-700"
                                                        >
                                                            <Lock size={14} />
                                                            Kunci Vendor
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            <Separator className="my-3" />

                                            {/* Product entry — desktop table */}
                                            <div className="hidden overflow-x-auto lg:block">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow className="bg-primary/10">
                                                            <TableHead>
                                                                Nama Produk
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                Stok Awal
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                Sisa Sistem
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                Sisa Nyata
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                Harga
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                Terjual Real
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                <LaneHeaderLabel
                                                                    label="Hak Vendor"
                                                                    info={LANE_INFO.hakVendor}
                                                                />
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                <LaneHeaderLabel
                                                                    label="Tercatat Kasir"
                                                                    info={LANE_INFO.tercatat}
                                                                />
                                                            </TableHead>
                                                            <TableHead className="text-center">
                                                                <LaneHeaderLabel
                                                                    label="Selisih Cafe"
                                                                    info={LANE_INFO.selisih}
                                                                />
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>

                                                    <TableBody>
                                                        {selectedSupplier.product.map(
                                                            (p) => {
                                                                const stokAwal =
                                                                    p.initial_quantity ??
                                                                    0;
                                                                const harga =
                                                                    parseFloat(
                                                                        p.selling_price ??
                                                                            0,
                                                                    );
                                                                const sisaSistem =
                                                                    p.stock_quantity;
                                                                const nyata =
                                                                    stokNyata[p.id] ??
                                                                    sisaSistem;
                                                                const terjualReal =
                                                                    stokAwal - nyata;
                                                                const lane =
                                                                    calculateProductLanes(
                                                                        p,
                                                                        selectedSupplier.charity_rate,
                                                                    );

                                                                // Only a submitted lock
                                                                // freezes the inputs.
                                                                // While counting, the
                                                                // petugas still needs to
                                                                // type the real
                                                                // quantities.
                                                                const locked =
                                                                    isSubmitted;

                                                                const direction =
                                                                    varianceDirection(
                                                                        lane.selisih,
                                                                    );

                                                                return (
                                                                    <TableRow
                                                                        key={p.id}
                                                                        className={cn(
                                                                            "border-l-4",
                                                                            direction ===
                                                                                "down"
                                                                                ? "border-l-red-400"
                                                                                : direction ===
                                                                                    "up"
                                                                                  ? "border-l-emerald-400"
                                                                                  : "border-l-transparent",
                                                                        )}
                                                                    >
                                                                        <TableCell>
                                                                            {p.name}
                                                                        </TableCell>

                                                                        <TableCell className="text-center">
                                                                            {stokAwal}
                                                                        </TableCell>

                                                                        <TableCell className="text-center font-bold text-blue-600">
                                                                            {sisaSistem}
                                                                        </TableCell>

                                                                        {/* SISA NYATA INPUT */}
                                                                        <TableCell className="text-center">
                                                                            <StockCounterInput
                                                                                value={
                                                                                    stokNyata[
                                                                                        p.id
                                                                                    ] ??
                                                                                    sisaSistem
                                                                                }
                                                                                disabled={
                                                                                    locked
                                                                                }
                                                                                onChange={(
                                                                                    v,
                                                                                ) =>
                                                                                    handleChange(
                                                                                        p.id,
                                                                                        v,
                                                                                    )
                                                                                }
                                                                                onIncrement={() =>
                                                                                    incrementStock(
                                                                                        p.id,
                                                                                    )
                                                                                }
                                                                                onDecrement={() =>
                                                                                    decrementStock(
                                                                                        p.id,
                                                                                    )
                                                                                }
                                                                            />
                                                                        </TableCell>

                                                                        <TableCell className="text-center">
                                                                            {formatRupiah(
                                                                                harga,
                                                                            )}
                                                                        </TableCell>

                                                                        <TableCell className="text-center font-semibold">
                                                                            {terjualReal}
                                                                        </TableCell>

                                                                        <TableCell className="text-center font-bold text-emerald-700">
                                                                            {formatRupiah(
                                                                                lane.hakVendor,
                                                                            )}
                                                                        </TableCell>

                                                                        <TableCell className="text-center text-blue-700">
                                                                            {formatRupiah(
                                                                                lane.tercatat,
                                                                            )}
                                                                        </TableCell>

                                                                        <TableCell
                                                                            className={cn(
                                                                                "text-center font-bold",
                                                                                direction ===
                                                                                    "down"
                                                                                    ? "text-red-700"
                                                                                    : direction ===
                                                                                        "up"
                                                                                      ? "text-green-700"
                                                                                      : "text-gray-400",
                                                                            )}
                                                                        >
                                                                            <span className="inline-flex items-center gap-1">
                                                                                <VarianceIcon
                                                                                    amount={
                                                                                        lane.selisih
                                                                                    }
                                                                                />
                                                                                {lane.selisih ===
                                                                                0
                                                                                    ? "-"
                                                                                    : formatRupiah(
                                                                                          lane.selisih,
                                                                                      )}
                                                                            </span>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                );
                                                            },
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>

                                            {/* Product entry — mobile/tablet cards */}
                                            <div className="flex flex-col gap-3 lg:hidden">
                                                {selectedSupplier.product.map(
                                                    (p) => {
                                                        const stokAwal =
                                                            p.initial_quantity ?? 0;
                                                        const harga = parseFloat(
                                                            p.selling_price ?? 0,
                                                        );
                                                        const sisaSistem =
                                                            p.stock_quantity;
                                                        const nyata =
                                                            stokNyata[p.id] ??
                                                            sisaSistem;
                                                        const terjualReal =
                                                            stokAwal - nyata;
                                                        const lane =
                                                            calculateProductLanes(
                                                                p,
                                                                selectedSupplier.charity_rate,
                                                            );
                                                        const locked = isSubmitted;

                                                        return (
                                                            <Card
                                                                key={p.id}
                                                                className={cn(
                                                                    "border",
                                                                    locked &&
                                                                        "opacity-60",
                                                                )}
                                                            >
                                                                <CardContent className="flex flex-col gap-3 p-3">
                                                                    {/* Header spans both columns */}
                                                                    <div className="flex items-start justify-between gap-2">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="font-semibold">
                                                                                {p.name}
                                                                            </span>
                                                                            {locked && (
                                                                                <Lock
                                                                                    size={
                                                                                        14
                                                                                    }
                                                                                    className="text-red-500"
                                                                                />
                                                                            )}
                                                                        </div>
                                                                        <span className="text-sm text-muted-foreground">
                                                                            {formatRupiah(
                                                                                harga,
                                                                            )}
                                                                        </span>
                                                                    </div>

                                                                    {/* Split 2 columns: left = data & input, right = money lanes.
                                                                        Both sides size to their own content (flex, not a 50/50
                                                                        grid) and justify-between spreads them across the card -
                                                                        no dead gutter, no artificial width cap. */}
                                                                    <div className="flex items-start justify-between gap-4">
                                                                        {/* Left: Stok Awal + Terjual Real | Sisa Sistem + Sisa Real (input) */}
                                                                        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                                                            <div className="flex flex-col gap-0.5">
                                                                                <span className="text-sm text-muted-foreground">
                                                                                    Stok Awal
                                                                                </span>
                                                                                <span className="text-lg font-semibold text-foreground">
                                                                                    {stokAwal}
                                                                                </span>
                                                                            </div>
                                                                            <div className="flex flex-col gap-0.5">
                                                                                <span className="text-sm text-muted-foreground">
                                                                                    Sisa Sistem
                                                                                </span>
                                                                                <span className="text-lg font-semibold text-foreground">
                                                                                    {sisaSistem}
                                                                                </span>
                                                                            </div>
                                                                            <div className="flex flex-col gap-0.5">
                                                                                <span className="text-sm text-muted-foreground">
                                                                                    Terjual Real
                                                                                </span>
                                                                                <span className="text-lg font-semibold text-foreground">
                                                                                    {terjualReal}
                                                                                </span>
                                                                            </div>
                                                                            <div className="flex flex-col gap-1">
                                                                                <span className="text-sm text-muted-foreground">
                                                                                    Sisa Real
                                                                                </span>
                                                                                <StockCounterInput
                                                                                    size="sm"
                                                                                    value={
                                                                                        stokNyata[
                                                                                            p.id
                                                                                        ] ??
                                                                                        sisaSistem
                                                                                    }
                                                                                    disabled={
                                                                                        locked
                                                                                    }
                                                                                    onChange={(v) =>
                                                                                        handleChange(
                                                                                            p.id,
                                                                                            v,
                                                                                        )
                                                                                    }
                                                                                    onIncrement={() =>
                                                                                        incrementStock(
                                                                                            p.id,
                                                                                        )
                                                                                    }
                                                                                    onDecrement={() =>
                                                                                        decrementStock(
                                                                                            p.id,
                                                                                        )
                                                                                    }
                                                                                />
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex flex-col gap-1.5 shrink-0">
                                                                            <LaneSummaryCard
                                                                                layout="inline"
                                                                                tone="vendor"
                                                                                label="Hak Vendor"
                                                                                amount={
                                                                                    lane.hakVendor
                                                                                }
                                                                                description={
                                                                                    LANE_INFO.hakVendor
                                                                                }
                                                                                formatRupiah={
                                                                                    formatRupiah
                                                                                }
                                                                            />
                                                                            <LaneSummaryCard
                                                                                layout="inline"
                                                                                tone="recorded"
                                                                                label="Tercatat Kasir"
                                                                                amount={
                                                                                    lane.tercatat
                                                                                }
                                                                                description={
                                                                                    LANE_INFO.tercatat
                                                                                }
                                                                                formatRupiah={
                                                                                    formatRupiah
                                                                                }
                                                                            />
                                                                            <LaneSummaryCard
                                                                                layout="inline"
                                                                                tone="variance"
                                                                                variance={varianceDirection(
                                                                                    lane.selisih,
                                                                                )}
                                                                                label="Selisih Cafe"
                                                                                amount={
                                                                                    lane.selisih
                                                                                }
                                                                                description={
                                                                                    LANE_INFO.selisih
                                                                                }
                                                                                formatRupiah={
                                                                                    formatRupiah
                                                                                }
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </CardContent>
                                                            </Card>
                                                        );
                                                    },
                                                )}
                                            </div>

                                            {/* Summary */}
                                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                <LaneSummaryCard
                                                    tone="vendor"
                                                    label="Hak Vendor"
                                                    amount={totals.totalHakVendor}
                                                    description={LANE_INFO.hakVendor}
                                                    formatRupiah={formatRupiah}
                                                    footnote={
                                                        <>
                                                            Bruto{" "}
                                                            {formatRupiah(
                                                                totals.totalBruttoReal,
                                                            )}{" "}
                                                            − potongan{" "}
                                                            {
                                                                selectedSupplier.charity_rate
                                                            }
                                                            % (
                                                            {formatRupiah(
                                                                totals.totalBruttoReal -
                                                                    totals.totalHakVendor,
                                                            )}
                                                            )
                                                        </>
                                                    }
                                                />
                                                <LaneSummaryCard
                                                    tone="recorded"
                                                    label="Tercatat Kasir"
                                                    amount={totals.totalTercatat}
                                                    description={LANE_INFO.tercatat}
                                                    formatRupiah={formatRupiah}
                                                />
                                                <LaneSummaryCard
                                                    tone="variance"
                                                    variance={varianceDirection(
                                                        totals.totalSelisih,
                                                    )}
                                                    label="Selisih Cafe"
                                                    amount={totals.totalSelisih}
                                                    description={LANE_INFO.selisih}
                                                    formatRupiah={formatRupiah}
                                                />
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="mt-4 flex justify-end">
                                                <Button
                                                    className="h-11 bg-primary px-6 text-white"
                                                    disabled={isSubmitted}
                                                    onClick={handleSaveAndPrint}
                                                >
                                                    Simpan &amp; Cetak
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <div className="flex h-64 items-center justify-center text-center text-muted-foreground lg:h-full">
                                        Pilih vendor untuk melihat detail.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </Authenticated>
    );
}
