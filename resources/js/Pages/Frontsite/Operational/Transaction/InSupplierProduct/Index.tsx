import BarcodeCard from "@/Components/InSupplierProductTransaction/BarcodeCard";
import ButtonWithAlert from "@/Components/InSupplierProductTransaction/ConfirmButton";
import {
    HistoryPanel,
    HistoryRange,
    MobileHistorySheet,
} from "@/Components/InSupplierProductTransaction/HistoryPanel";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
import { ALargeSmall, Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Scales the document root font-size, which rescales every Tailwind
// text-* class (rem-based) on the page — including nested table cells,
// badges, and buttons that already carry their own explicit size class.
type FontSize = "sm" | "md" | "lg" | "xl";
const FONT_SIZE_KEY = "setor-barang-font-size";
const FONT_SIZE_SCALE: Record<FontSize, string> = {
    sm: "87.5%",
    md: "100%",
    lg: "112.5%",
    xl: "125%",
};
const FONT_SIZE_LABEL: Record<FontSize, string> = {
    sm: "Kecil",
    md: "Normal",
    lg: "Besar",
    xl: "Ekstra",
};

const formatRp = (value: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    })
        .format(value)
        .replace(/,00$/, ",-");

export default function Index({ auth }: { auth: any }) {
    const barcodeInputRef = useRef<{ focus: () => void }>(null);
    const { toast } = useToast();

    const [history, setHistory] = useState<any[]>([]);
    const [cart, setCart] = useState<any[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [historyRange, setHistoryRange] = useState<HistoryRange>("today");
    const [historyDate, setHistoryDate] = useState<string>(() =>
        new Date().toISOString().slice(0, 10),
    );

    /* ─── font size ─── */
    const [fontSize, setFontSize] = useState<FontSize>(() => {
        try {
            return (localStorage.getItem(FONT_SIZE_KEY) as FontSize) ?? "md";
        } catch {
            return "md";
        }
    });

    useEffect(() => {
        try {
            document.documentElement.style.fontSize = FONT_SIZE_SCALE[fontSize];
            localStorage.setItem(FONT_SIZE_KEY, fontSize);
        } catch {}
        return () => {
            // restore browser default when leaving the page
            document.documentElement.style.fontSize = "";
        };
    }, [fontSize]);

    /* ─── helpers ─── */
    const refocus = () => barcodeInputRef.current?.focus();

    const addToCart = (product: any) => {
        setCart((prev) => {
            const existing = prev.find((i) => i.id === product.id);
            if (existing) {
                return prev.map((i) =>
                    i.id === product.id
                        ? {
                              ...i,
                              quantity: i.quantity + 1,
                              total_price:
                                  (i.quantity + 1) * i.selling_price,
                          }
                        : i,
                );
            }
            return [
                ...prev,
                {
                    ...product,
                    quantity: 1,
                    // `* 1` forces numeric coercion, matching the
                    // multiplication used everywhere else total_price is
                    // set. selling_price arrives from the API as a string
                    // (decimal cast) — assigning it here bare left
                    // total_price as a string, which made the totalValue
                    // reduce() below fall back to string concatenation
                    // instead of addition the moment it hit this item.
                    total_price: 1 * product.selling_price,
                },
            ];
        });
    };

    const changeQty = (index: number, qty: number) => {
        if (qty < 1) return;
        setCart((prev) =>
            prev.map((item, i) =>
                i === index
                    ? {
                          ...item,
                          quantity: qty,
                          total_price: qty * item.selling_price,
                      }
                    : item,
            ),
        );
    };

    const removeItem = (index: number) => {
        setCart((prev) => prev.filter((_, i) => i !== index));
    };

    /* ─── API calls ─── */
    const fetchHistory = async (
        rangeOverride: HistoryRange = historyRange,
        dateOverride: string = historyDate,
    ) => {
        setLoadingHistory(true);
        try {
            const params: Record<string, string> = { range: rangeOverride };
            if (rangeOverride === "custom" && dateOverride) {
                params.date = dateOverride;
            }
            const res = await axios.get(route("api.in.history"), { params });
            setHistory(res.data);
        } catch {
            // silent — history non-critical
        } finally {
            setLoadingHistory(false);
        }
    };

    useEffect(() => {
        fetchHistory(historyRange, historyDate);
    }, [historyRange, historyDate]);

    const fetchProductByBarcode = async (barcode: string) => {
        try {
            const res = await axios.get(route("api.product.item", barcode));
            const p = res.data.transactions;
            addToCart({
                id: p.id,
                name: p.name,
                selling_price: p.selling_price,
                barcode: p.barcode,
                supplier: {
                    id: p.supplier.id,
                    no: p.supplier.no,
                    name: p.supplier.name,
                },
            });
            toast({
                title: "Ditambahkan",
                description: p.name,
                duration: 1000,
            });
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Barang tidak ditemukan",
                description:
                    error?.response?.data?.error ??
                    "Barcode tidak dikenali. Coba lagi.",
                duration: 2000,
            });
            throw error;
        }
    };

    useEffect(() => {
        refocus();
        fetchHistory();
    }, []);

    /* ─── auto-refocus when cart empties (after submit or manual clear) ─── */
    const prevCartLen = useRef(cart.length);
    useEffect(() => {
        if (prevCartLen.current > 0 && cart.length === 0) {
            refocus();
        }
        prevCartLen.current = cart.length;
    }, [cart.length]);

    /* ─── derived ─── */
    const totalQty = cart.reduce((s, i) => s + i.quantity, 0);
    const totalValue = cart.reduce((s, i) => s + i.total_price, 0);

    return (
        <Authenticated user={auth.user}>
            <Head title="Setor Barang" />

            {/* ── Toolbar: font size control + mobile history trigger, one symmetric row ── */}
            <div className="flex items-center justify-between gap-3 px-4 pt-4">
                <div className="flex items-center gap-2 min-w-0">
                    <ALargeSmall className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-sm text-muted-foreground shrink-0">
                        Ukuran Teks:
                    </span>
                    <div className="inline-flex rounded-lg border border-border bg-white p-0.5 gap-0.5">
                        {(Object.keys(FONT_SIZE_SCALE) as FontSize[]).map(
                            (size) => (
                                <button
                                    key={size}
                                    type="button"
                                    onClick={() => setFontSize(size)}
                                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                                        fontSize === size
                                            ? "bg-primary text-primary-foreground"
                                            : "text-muted-foreground hover:bg-muted"
                                    }`}
                                    style={{
                                        fontSize:
                                            size === "sm"
                                                ? "0.75rem"
                                                : size === "md"
                                                  ? "0.875rem"
                                                  : size === "lg"
                                                    ? "1rem"
                                                    : "1.125rem",
                                    }}
                                    aria-pressed={fontSize === size}
                                    title={FONT_SIZE_LABEL[size]}
                                >
                                    A
                                </button>
                            ),
                        )}
                    </div>
                </div>

                {/* Mobile-only: riwayat via bottom sheet, same row as font size control */}
                <div className="lg:hidden shrink-0">
                    <MobileHistorySheet
                        history={history}
                        loadingHistory={loadingHistory}
                        refresh={() => fetchHistory(historyRange, historyDate)}
                        range={historyRange}
                        onRangeChange={setHistoryRange}
                        customDate={historyDate}
                        onCustomDateChange={setHistoryDate}
                    />
                </div>
            </div>

            {/* ── Page wrapper: full-height columns ── */}
            <div className="flex flex-col lg:flex-row gap-4 p-4 h-full min-h-[calc(100dvh-4rem)]">

                {/* ════════════════════════════════════
                    LEFT COLUMN  (barcode + cart)
                ════════════════════════════════════ */}
                <div className="flex flex-col gap-4 flex-1 min-w-0">

                    {/* Barcode scanner panel */}
                    <BarcodeCard
                        barcodeInputRef={barcodeInputRef}
                        onBarcodeSubmit={fetchProductByBarcode}
                        loading={loadingHistory}
                        refocus={refocus}
                    />

                    {/* Cart + Submit: side-by-side from mobile up */}
                    <div className="flex flex-row gap-4 flex-1 min-h-0">

                    {/* Cart table */}
                    <div className="flex-1 flex flex-col bg-white border border-border rounded-xl shadow-sm overflow-hidden min-w-0">
                        {/* Header */}
                        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
                            <span className="font-semibold text-sm text-foreground">
                                Daftar Barang
                            </span>
                            {cart.length > 0 && (
                                <Badge variant="secondary">
                                    {cart.length} item
                                </Badge>
                            )}
                        </div>

                        {/* Table */}
                        {cart.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-16 text-center">
                                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                                    <svg
                                        className="w-7 h-7 text-muted-foreground"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={1.5}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M20 7H4a1 1 0 00-1 1v11a1 1 0 001 1h16a1 1 0 001-1V8a1 1 0 00-1-1z"
                                        />
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"
                                        />
                                    </svg>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Belum ada barang.
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Scan atau masukkan barcode untuk menambah.
                                </p>
                            </div>
                        ) : (
                            <ScrollArea className="flex-1">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-muted/50 text-xs text-muted-foreground uppercase tracking-wide">
                                            <th className="text-left px-4 py-2 font-medium">
                                                Barang
                                            </th>
                                            <th className="text-left px-4 py-2 font-medium hidden sm:table-cell">
                                                Barcode
                                            </th>
                                            <th className="text-left px-4 py-2 font-medium hidden md:table-cell">
                                                Supplier
                                            </th>
                                            <th className="text-right px-4 py-2 font-medium hidden sm:table-cell">
                                                Harga
                                            </th>
                                            <th className="text-center px-4 py-2 font-medium">
                                                Qty
                                            </th>
                                            <th className="text-right px-4 py-2 font-medium hidden sm:table-cell">
                                                Subtotal
                                            </th>
                                            <th className="px-4 py-2" />
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {cart.map((product, index) => (
                                            <tr
                                                key={product.id}
                                                className="hover:bg-muted/20 transition-colors"
                                            >
                                                {/* Name */}
                                                <td className="px-4 py-3">
                                                    <span className="font-medium text-foreground line-clamp-1">
                                                        {product.name}
                                                    </span>
                                                </td>

                                                {/* Barcode */}
                                                <td className="px-4 py-3 hidden sm:table-cell">
                                                    <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                                                        {product.barcode}
                                                    </span>
                                                </td>

                                                {/* Supplier */}
                                                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground text-xs">
                                                    {product.supplier?.name}
                                                </td>

                                                {/* Harga */}
                                                <td className="px-4 py-3 text-right hidden sm:table-cell text-muted-foreground">
                                                    {formatRp(
                                                        product.selling_price,
                                                    )}
                                                </td>

                                                {/* Qty stepper */}
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            className="w-7 h-7"
                                                            disabled={
                                                                product.quantity <=
                                                                1
                                                            }
                                                            onClick={() =>
                                                                changeQty(
                                                                    index,
                                                                    product.quantity -
                                                                        1,
                                                                )
                                                            }
                                                        >
                                                            <Minus className="w-3 h-3" />
                                                        </Button>
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            value={
                                                                product.quantity
                                                            }
                                                            onChange={(e) =>
                                                                changeQty(
                                                                    index,
                                                                    parseInt(
                                                                        e.target
                                                                            .value,
                                                                    ) || 1,
                                                                )
                                                            }
                                                            onFocus={(e) =>
                                                                e.target.select()
                                                            }
                                                            className="w-16 h-8 text-center text-base font-medium border border-border rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            className="w-7 h-7"
                                                            onClick={() =>
                                                                changeQty(
                                                                    index,
                                                                    product.quantity +
                                                                        1,
                                                                )
                                                            }
                                                        >
                                                            <Plus className="w-3 h-3" />
                                                        </Button>
                                                    </div>
                                                </td>

                                                {/* Subtotal */}
                                                <td className="px-4 py-3 text-right font-semibold hidden sm:table-cell">
                                                    {formatRp(
                                                        product.total_price,
                                                    )}
                                                </td>

                                                {/* Delete */}
                                                <td className="px-4 py-3 text-right">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="w-7 h-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                                        onClick={() =>
                                                            removeItem(index)
                                                        }
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </ScrollArea>
                        )}
                    </div>

                    {/* Summary + submit — right side of cart row */}
                    <div className="w-48 sm:w-56 shrink-0 flex flex-col">
                        <ButtonWithAlert
                            formData={{ items: cart }}
                            resetForm={() => setCart([])}
                            refresh={fetchHistory}
                            itemCount={cart.length}
                            totalQuantity={totalQty}
                            totalValue={totalValue}
                            onAfterSubmit={refocus}
                        />
                    </div>

                    </div>{/* end Cart + Submit row */}
                </div>

                {/* ════════════════════════════════════
                    RIGHT COLUMN  (history) — desktop only, mobile uses bottom sheet
                ════════════════════════════════════ */}
                <div className="hidden lg:flex lg:w-80 xl:w-96 shrink-0 lg:h-[calc(100dvh-5.5rem)] lg:sticky lg:top-4">
                    <HistoryPanel
                        history={history}
                        loadingHistory={loadingHistory}
                        refresh={() => fetchHistory(historyRange, historyDate)}
                        range={historyRange}
                        onRangeChange={setHistoryRange}
                        customDate={historyDate}
                        onCustomDateChange={setHistoryDate}
                    />
                </div>
            </div>
        </Authenticated>
    );
}
