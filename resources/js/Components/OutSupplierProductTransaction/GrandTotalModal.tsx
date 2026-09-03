import LaneSummaryCard from "@/Components/OutSupplierProductTransaction/LaneSummaryCard";
import { Button } from "@/Components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/Components/ui/dialog";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { Skeleton } from "@/Components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";
import { cn } from "@/lib/utils";
import axios from "axios";
import { BarChart3, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

function VarianceIcon({ amount }: { amount: number }) {
    if (amount < 0) return <TrendingDown size={13} />;
    if (amount > 0) return <TrendingUp size={13} />;
    return <Minus size={13} />;
}

function varianceDirection(amount: number): "up" | "down" | "flat" {
    if (amount < 0) return "down";
    if (amount > 0) return "up";
    return "flat";
}

/**
 * Local skeleton — 7 columns to match the data table. Uses the shadcn
 * Skeleton primitive (animate-pulse bg-muted rounded-md) replacing the old
 * hand-rolled bg-gray-300 divs.
 */
function SkeletonRow() {
    return (
        <TableRow>
            {[32, 28, 12, 24, 24, 24, 24].map((w, i) => (
                <TableCell key={i}>
                    <Skeleton
                        className={cn(
                            "h-4",
                            i >= 2 ? "ml-auto" : "",
                        )}
                        style={{ width: `${w * 4}px` }}
                    />
                </TableCell>
            ))}
        </TableRow>
    );
}

export default function GrandTotalModal({ formatRupiah }) {
    const [open, setOpen] = useState(false);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Safe fetch + null validation
    const fetchTodayData = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route("api.out.today"));
            const raw = response.data?.data;

            if (!Array.isArray(raw) || raw.length === 0) {
                setData([]);
                return;
            }

            setData(raw);
        } catch (err) {
            console.error("Error fetching daily summary:", err);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) fetchTodayData();
    }, [open]);

    // Read the three money lanes off the stored row (issue #84).
    //
    // This used to recompute them from `item.product`, which reads the CURRENT
    // product: stock is reset to 0 every week and prices change between
    // periods, so a recap opened after a reset showed numbers that never
    // matched the transaction. The row carries its own snapshot now, so it is
    // the only correct source.
    const calculateRow = (item) => {
        if (!item) {
            return { harga: 0, terjualReal: 0, hakVendor: 0, tercatat: 0, selisih: 0 };
        }

        const setor = Number(item.deposited_quantity ?? 0);
        const realQty = Number(item.real_quantity ?? 0);

        return {
            harga: Number(item.selling_price ?? 0),
            terjualReal: setor - realQty,
            hakVendor: Number(item.vendor_payable ?? 0),
            tercatat: Number(item.recorded_gross ?? 0),
            selisih: Number(item.variance_amount ?? 0),
        };
    };

    const calculateGrandTotal = () =>
        (data ?? []).reduce(
            (acc, item) => {
                const r = calculateRow(item);
                return {
                    hakVendor: acc.hakVendor + r.hakVendor,
                    tercatat: acc.tercatat + r.tercatat,
                    selisih: acc.selisih + r.selisih,
                };
            },
            { hakVendor: 0, tercatat: 0, selisih: 0 },
        );

    const grand = calculateGrandTotal();

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    className="flex h-11 items-center gap-2 border-emerald-600 px-4 text-emerald-700 hover:bg-emerald-50"
                >
                    <BarChart3 size={16} />
                    Lihat Rekap Pembayaran
                </Button>
            </DialogTrigger>

            <DialogContent
                className="flex max-w-5xl flex-col overflow-hidden rounded-xl bg-white p-0 shadow-lg"
                style={{ maxHeight: "85dvh" }}
            >
                <DialogHeader className="border-b border-emerald-200 bg-emerald-50 px-6 pb-2 pt-4">
                    <DialogTitle className="text-lg font-bold text-emerald-700">
                        Rekap Produk Keluar Hari Ini
                    </DialogTitle>
                    <p className="text-sm text-emerald-600/80">
                        Semua transaksi yang sudah disubmit hari ini.
                    </p>
                </DialogHeader>

                <div className="flex flex-1 flex-col overflow-hidden p-4">
                    {/* Table — overflow-x-auto so columns don't bleed off on phones */}
                    <div className="overflow-x-auto rounded-md border border-emerald-200">
                        <Table>
                            <TableHeader className="sticky top-0 z-10 bg-emerald-100">
                                <TableRow>
                                    <TableHead>Supplier</TableHead>
                                    <TableHead>Produk</TableHead>
                                    <TableHead className="text-right">Terjual Real</TableHead>
                                    <TableHead className="text-right">Harga</TableHead>
                                    <TableHead className="text-right">Hak Vendor</TableHead>
                                    <TableHead className="text-right">Tercatat Kasir</TableHead>
                                    <TableHead className="text-right">Selisih Cafe</TableHead>
                                </TableRow>
                            </TableHeader>
                        </Table>

                        {loading ? (
                            <Table>
                                <TableBody>
                                    <SkeletonRow />
                                    <SkeletonRow />
                                    <SkeletonRow />
                                    <SkeletonRow />
                                </TableBody>
                            </Table>
                        ) : data.length === 0 ? (
                            <div className="flex h-40 items-center justify-center text-muted-foreground">
                                Tidak ada transaksi hari ini.
                            </div>
                        ) : (
                            // Same fix as Index.tsx's sidebar: ScrollArea needs an
                            // explicit height, not max-h — Radix's Viewport is h-full
                            // and won't scroll against an indefinite Root height.
                            <ScrollArea className="h-[40dvh]">
                                <Table>
                                    <TableBody>
                                        {data.map((item) => {
                                            const row = calculateRow(item);
                                            const direction = varianceDirection(row.selisih);

                                            return (
                                                <TableRow key={item.id}>
                                                    {/* Bug fix: was "Supplier {item.supplier_id}" —
                                                        api.out.today eager-loads supplier, so
                                                        item.supplier?.name is available */}
                                                    <TableCell className="font-medium text-primary">
                                                        {item.supplier?.name ??
                                                            "Supplier " + item.supplier_id}
                                                    </TableCell>

                                                    <TableCell>
                                                        {item.product?.name ?? "-"}
                                                    </TableCell>

                                                    <TableCell className="text-right">
                                                        {row.terjualReal}
                                                    </TableCell>

                                                    <TableCell className="text-right">
                                                        {formatRupiah(row.harga)}
                                                    </TableCell>

                                                    <TableCell className="text-right font-semibold text-emerald-700">
                                                        {formatRupiah(row.hakVendor)}
                                                    </TableCell>

                                                    <TableCell className="text-right text-blue-700">
                                                        {formatRupiah(row.tercatat)}
                                                    </TableCell>

                                                    <TableCell
                                                        className={cn(
                                                            "text-right font-semibold",
                                                            direction === "down"
                                                                ? "text-red-600"
                                                                : direction === "up"
                                                                  ? "text-green-700"
                                                                  : "text-gray-400",
                                                        )}
                                                    >
                                                        <span className="inline-flex items-center justify-end gap-1">
                                                            <VarianceIcon amount={row.selisih} />
                                                            {row.selisih === 0
                                                                ? "-"
                                                                : formatRupiah(row.selisih)}
                                                        </span>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </ScrollArea>
                        )}
                    </div>

                    {/* Grand total — LaneSummaryCard stacked ×3, same language as Index.tsx */}
                    {!loading && data.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <LaneSummaryCard
                                tone="vendor"
                                label="Total Hak Vendor"
                                amount={grand.hakVendor}
                                formatRupiah={formatRupiah}
                            />
                            <LaneSummaryCard
                                tone="recorded"
                                label="Total Tercatat Kasir"
                                amount={grand.tercatat}
                                formatRupiah={formatRupiah}
                            />
                            <LaneSummaryCard
                                tone="variance"
                                variance={varianceDirection(grand.selisih)}
                                label="Total Selisih Cafe"
                                amount={grand.selisih}
                                formatRupiah={formatRupiah}
                            />
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
