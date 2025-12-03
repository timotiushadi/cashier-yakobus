import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/Components/ui/dialog";
import { ScrollArea } from "@/Components/ui/scroll-area";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";
import axios from "axios";
import { useEffect, useState } from "react";

export default function GrandTotalModal({ formatRupiah }) {
    const [open, setOpen] = useState(false);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Skeleton Row
    const SkeletonRow = () => (
        <TableRow className="animate-pulse">
            <TableCell>
                <div className="h-4 bg-gray-300 rounded w-20"></div>
            </TableCell>
            <TableCell>
                <div className="h-4 bg-gray-300 rounded w-24"></div>
            </TableCell>
            <TableCell className="text-right">
                <div className="h-4 bg-gray-300 rounded w-16 ml-auto"></div>
            </TableCell>
            <TableCell className="text-right">
                <div className="h-4 bg-gray-300 rounded w-16 ml-auto"></div>
            </TableCell>
            <TableCell className="text-right">
                <div className="h-4 bg-gray-300 rounded w-16 ml-auto"></div>
            </TableCell>
            <TableCell className="text-right">
                <div className="h-4 bg-gray-300 rounded w-16 ml-auto"></div>
            </TableCell>
        </TableRow>
    );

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

            setData(raw); // direct, because each row already represents a product for a supplier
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

    // Calculate per-row product totals
    const calculateRow = (item) => {
        if (!item || !item.product) {
            return { terjual: 0, total: 0, nombok: 0 };
        }

        try {
            const harga = Number(item.product.selling_price ?? 0);
            const initial = Number(item.product.initial_quantity ?? 0);
            const stock = Number(item.product.stock_quantity ?? 0);
            const realQty = Number(item.real_quantity ?? 0);

            const terjual = initial - stock;
            const total = terjual * harga;

            const selisih = realQty - stock;
            const nombok = selisih < 0 ? Math.abs(selisih) * harga : 0;

            return { terjual, total, nombok };
        } catch {
            return { terjual: 0, total: 0, nombok: 0 };
        }
    };

    // GRand total
    const calculateGrandTotal = () => {
        let total = 0;
        let nombok = 0;

        (data ?? []).forEach((item) => {
            const r = calculateRow(item);
            total += r.total;
            nombok += r.nombok;
        });

        return { total, nombok };
    };

    const grand = calculateGrandTotal();

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    className="border-emerald-600 text-emerald-700 hover:bg-emerald-100"
                >
                    Lihat Rekap Pembayaran
                </Button>
            </DialogTrigger>

            <DialogContent
                className="max-w-5xl bg-white rounded-xl shadow-lg p-0 overflow-hidden flex flex-col"
                style={{ maxHeight: "80vh" }}
            >
                <DialogHeader className="px-6 pt-4 pb-2 border-b border-emerald-200 bg-emerald-50">
                    <DialogTitle className="text-emerald-700 font-bold text-lg">
                        Rekap Produk Keluar Hari Ini
                    </DialogTitle>
                </DialogHeader>

                <Card className="border-none shadow-none flex-1 flex flex-col">
                    <CardContent className="p-4 flex-1 flex flex-col">
                        <div className="overflow-hidden border border-emerald-200 rounded-md bg-emerald-50 flex flex-col">
                            <Table>
                                <TableHeader className="bg-emerald-100 sticky top-0 z-10">
                                    <TableRow>
                                        <TableHead>Supplier</TableHead>
                                        <TableHead>Produk</TableHead>
                                        <TableHead className="text-right">
                                            Terjual
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Harga
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Total
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Nombok
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                            </Table>

                            {loading ? (
                                <ScrollArea className="max-h-[45vh]">
                                    <Table>
                                        <TableBody>
                                            <SkeletonRow />
                                            <SkeletonRow />
                                            <SkeletonRow />
                                            <SkeletonRow />
                                        </TableBody>
                                    </Table>
                                </ScrollArea>
                            ) : (
                                <div className="relative flex-1">
                                    <ScrollArea className="max-h-[45vh]">
                                        {data.length === 0 ? (
                                            <div className="flex justify-center items-center h-[200px] text-gray-500">
                                                Tidak ada transaksi hari ini.
                                            </div>
                                        ) : (
                                            <Table>
                                                <TableBody>
                                                    {data.map((item) => {
                                                        const row =
                                                            calculateRow(item);

                                                        return (
                                                            <TableRow
                                                                key={item.id}
                                                            >
                                                                <TableCell className="font-medium text-primary">
                                                                    Supplier{" "}
                                                                    {
                                                                        item.supplier_id
                                                                    }
                                                                </TableCell>

                                                                <TableCell>
                                                                    {item
                                                                        .product
                                                                        ?.name ??
                                                                        "-"}
                                                                </TableCell>

                                                                <TableCell className="text-right">
                                                                    {
                                                                        row.terjual
                                                                    }
                                                                </TableCell>

                                                                <TableCell className="text-right">
                                                                    {formatRupiah(
                                                                        item
                                                                            .product
                                                                            ?.selling_price ??
                                                                            0,
                                                                    )}
                                                                </TableCell>

                                                                <TableCell className="text-right font-semibold text-emerald-800">
                                                                    {formatRupiah(
                                                                        row.total,
                                                                    )}
                                                                </TableCell>

                                                                <TableCell className="text-right text-red-600 font-semibold">
                                                                    {formatRupiah(
                                                                        row.nombok,
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        );
                                                    })}
                                                </TableBody>
                                            </Table>
                                        )}
                                    </ScrollArea>

                                    {/* Sticky Grand Total */}
                                    <div className="sticky bottom-0 border-t border-emerald-300 bg-emerald-200">
                                        <Table>
                                            <TableBody>
                                                <TableRow className="font-bold">
                                                    <TableCell>
                                                        Grand Total
                                                    </TableCell>
                                                    <TableCell></TableCell>
                                                    <TableCell></TableCell>
                                                    <TableCell className="text-right">
                                                        {formatRupiah(
                                                            grand.total,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right text-red-700">
                                                        {formatRupiah(
                                                            grand.nombok,
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </DialogContent>
        </Dialog>
    );
}
