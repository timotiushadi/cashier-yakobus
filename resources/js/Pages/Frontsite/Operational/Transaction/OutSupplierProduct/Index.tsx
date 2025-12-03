import GrandTotalModal from "@/Components/OutSupplierProductTransaction/Modal";
import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { Separator } from "@/Components/ui/separator";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { cn } from "@/lib/utils";
import { Head } from "@inertiajs/react";
import axios from "axios";
import { ChevronRight, Lock, Unlock } from "lucide-react";
import { useEffect, useState } from "react";

export default function Index({ auth }) {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [stokNyata, setStokNyata] = useState({});
    const [lockedSuppliers, setLockedSuppliers] = useState({}); // 🔒 NEW

    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route("api.out.list"));
            setSuppliers(response.data.data);
        } catch (error) {
            console.error("Error fetching list:", error);
        } finally {
            setLoading(false);
        }
    };

    // ------------------------------
    // STOCK CHANGE HANDLERS
    // 🔓 Auto-unlock when edited
    // ------------------------------
    const handleChange = (id, value) => {
        if (selectedSupplier) {
            setLockedSuppliers((prev) => ({
                ...prev,
                [selectedSupplier.id]: false,
            }));
        }
        setStokNyata((prev) => ({ ...prev, [id]: Number(value) }));
    };

    const decrementStock = (id) => {
        if (selectedSupplier) {
            setLockedSuppliers((prev) => ({
                ...prev,
                [selectedSupplier.id]: false,
            }));
        }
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
        if (selectedSupplier) {
            setLockedSuppliers((prev) => ({
                ...prev,
                [selectedSupplier.id]: false,
            }));
        }
        setStokNyata((prev) => {
            const current =
                prev[id] ??
                selectedSupplier?.product?.find((p) => p.id === id)
                    ?.stock_quantity ??
                0;

            return { ...prev, [id]: current + 1 };
        });
    };

    // ------------------------------
    // SUMMARY CALCULATIONS
    // ------------------------------
    const calculateTotals = (supplier) => {
        if (!supplier) return { totalHarga: 0, totalBayar: 0, totalNombok: 0 };

        let totalHarga = 0;
        let totalNombok = 0;

        supplier.product.forEach((p) => {
            const stokAwal = p.initial_quantity ?? 0;
            const terjual = stokAwal - (p.stock_quantity ?? 0);
            const harga = parseFloat(p.selling_price ?? 0);
            totalHarga += terjual * harga;

            const nyata = stokNyata[p.id] ?? p.stock_quantity;
            const selisih = nyata - p.stock_quantity;
            if (selisih < 0) totalNombok += Math.abs(selisih) * harga;
        });

        const totalBayar = totalHarga * (1 - supplier.charity_rate / 100);
        return { totalHarga, totalBayar, totalNombok };
    };

    const calculateGrandTotal = () => {
        let totalHarga = 0,
            totalBayar = 0,
            totalNombok = 0;

        suppliers.forEach((supplier) => {
            const subtotal = calculateTotals(supplier);
            totalHarga += subtotal.totalHarga;
            totalBayar += subtotal.totalBayar;
            totalNombok += subtotal.totalNombok;
        });

        return { totalHarga, totalBayar, totalNombok };
    };

    // ------------------------------
    // SUBMIT HANDLER (LOCK SUPPLIER)
    // ------------------------------
    const handleSaveAndPrint = async () => {
        if (!selectedSupplier) return alert("Pilih supplier terlebih dahulu");

        try {
            const productsPayload = selectedSupplier.product.map((p) => {
                const stokAwal = p.initial_quantity ?? 0;
                const terjual = stokAwal - p.stock_quantity;
                const nyata = stokNyata[p.id] ?? p.stock_quantity;
                const selisih = nyata - p.stock_quantity;
                const harga = parseFloat(p.selling_price ?? 0);

                return {
                    product_id: p.id,
                    sold_quantity: terjual,
                    real_quantity: nyata,
                    differences_quantity: selisih,
                    sold_bruto: harga * terjual,
                    real_bruto: harga * nyata,
                    differences_bruto: harga * selisih,
                    declaration:
                        selisih < 0 ? "KURANG" : selisih > 0 ? "LEBIH" : "SAMA",
                };
            });

            const payload = {
                supplier_id: selectedSupplier.id,
                products: productsPayload,
            };

            await axios.post(route("frontsite.out.product.store"), payload);

            // 🔒 LOCK SUPPLIER
            setLockedSuppliers((prev) => ({
                ...prev,
                [selectedSupplier.id]: true,
            }));

            alert("Data berhasil disimpan!");
        } catch (err) {
            console.error(err);
            alert("Gagal menyimpan data!");
        }
    };

    // ------------------------------
    // MANUAL UNLOCK BUTTON
    // ------------------------------
    const handleManualUnlock = () => {
        if (!selectedSupplier) return;
        setLockedSuppliers((prev) => ({
            ...prev,
            [selectedSupplier.id]: false,
        }));
        alert("Supplier berhasil dibuka kembali.");
    };

    const formatRupiah = (num) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(num);

    const totals = calculateTotals(selectedSupplier);
    const grand = calculateGrandTotal();

    useEffect(() => {
        fetchSuppliers();
    }, []);

    return (
        <Authenticated user={auth.user}>
            <Head title="Return Product" />
            <section className="p-2">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex h-screen gap-4 p-4 bg-background">
                        {/* ---------------- Sidebar ---------------- */}
                        <Card className="w-[250px] flex-shrink-0">
                            <CardContent className="p-0">
                                <ScrollArea className="h-[95vh]">
                                    {suppliers.map((supplier) => (
                                        <button
                                            key={supplier.id}
                                            onClick={() =>
                                                setSelectedSupplier(supplier)
                                            }
                                            className={cn(
                                                "w-full text-left p-3 hover:bg-accent/50 transition border flex justify-between",
                                                selectedSupplier?.id ===
                                                    supplier.id &&
                                                    "bg-primary/10 text-primary font-semibold",
                                            )}
                                        >
                                            {supplier.no} - {supplier.name}
                                            <ChevronRight />
                                        </button>
                                    ))}
                                </ScrollArea>
                            </CardContent>
                        </Card>

                        {/* ---------------- Right Section ---------------- */}
                        <div className="flex-1 overflow-y-auto">
                            {selectedSupplier ? (
                                <Card className="shadow-lg border-primary/20">
                                    <CardContent className="p-4">
                                        {/* Header */}
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h2 className="text-xl font-bold text-primary">
                                                    {selectedSupplier.name}
                                                </h2>
                                                <p className="text-sm text-gray-600 mb-3">
                                                    {selectedSupplier.address} —{" "}
                                                    {selectedSupplier.contact}
                                                </p>
                                            </div>

                                            {/* 🔓 Manual Unlock */}
                                            {lockedSuppliers[
                                                selectedSupplier.id
                                            ] && (
                                                <Button
                                                    variant="outline"
                                                    onClick={handleManualUnlock}
                                                    className="flex items-center gap-2 text-orange-600 border-orange-500"
                                                >
                                                    <Unlock size={16} />
                                                    Buka Kunci
                                                </Button>
                                            )}
                                        </div>

                                        <Separator className="my-3" />

                                        {/* Product Table */}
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
                                                        Terjual
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Sisa Sistem
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Harga
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Total Harga
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Sisa Nyata
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Selisih
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Harga Nombok
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>

                                            <TableBody>
                                                {selectedSupplier.product.map(
                                                    (p) => {
                                                        const stokAwal =
                                                            p.initial_quantity ??
                                                            0;
                                                        const terjual =
                                                            stokAwal -
                                                            p.stock_quantity;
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
                                                        const selisih =
                                                            nyata - sisaSistem;
                                                        const hargaNombok =
                                                            selisih < 0
                                                                ? Math.abs(
                                                                      selisih,
                                                                  ) * harga
                                                                : 0;

                                                        const locked =
                                                            lockedSuppliers[
                                                                selectedSupplier
                                                                    .id
                                                            ];

                                                        return (
                                                            <TableRow
                                                                key={p.id}
                                                                className={cn(
                                                                    selisih < 0
                                                                        ? "bg-red-50"
                                                                        : selisih >
                                                                            0
                                                                          ? "bg-green-50"
                                                                          : "bg-white",
                                                                )}
                                                            >
                                                                <TableCell>
                                                                    {p.name}
                                                                </TableCell>

                                                                <TableCell className="text-center">
                                                                    {stokAwal}
                                                                </TableCell>

                                                                <TableCell className="text-center">
                                                                    {terjual}
                                                                </TableCell>

                                                                <TableCell className="text-center text-blue-600 font-bold">
                                                                    {sisaSistem}
                                                                </TableCell>

                                                                <TableCell className="text-center">
                                                                    {formatRupiah(
                                                                        harga,
                                                                    )}
                                                                </TableCell>

                                                                <TableCell className="text-center text-emerald-700 font-bold">
                                                                    {formatRupiah(
                                                                        terjual *
                                                                            harga,
                                                                    )}
                                                                </TableCell>

                                                                {/* SISA NYATA INPUT */}
                                                                <TableCell className="text-center flex justify-center gap-1">
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="px-2 py-1 text-xs"
                                                                        disabled={
                                                                            locked
                                                                        }
                                                                        onClick={() =>
                                                                            decrementStock(
                                                                                p.id,
                                                                            )
                                                                        }
                                                                    >
                                                                        -
                                                                    </Button>

                                                                    <Input
                                                                        type="number"
                                                                        disabled={
                                                                            locked
                                                                        }
                                                                        value={
                                                                            stokNyata[
                                                                                p
                                                                                    .id
                                                                            ] ??
                                                                            sisaSistem
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            handleChange(
                                                                                p.id,
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                            )
                                                                        }
                                                                        className="w-[60px] text-center"
                                                                    />

                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="px-2 py-1 text-xs"
                                                                        disabled={
                                                                            locked
                                                                        }
                                                                        onClick={() =>
                                                                            incrementStock(
                                                                                p.id,
                                                                            )
                                                                        }
                                                                    >
                                                                        +
                                                                    </Button>
                                                                </TableCell>

                                                                <TableCell
                                                                    className={cn(
                                                                        "text-center font-semibold",
                                                                        selisih <
                                                                            0
                                                                            ? "text-red-600"
                                                                            : selisih >
                                                                                0
                                                                              ? "text-green-600"
                                                                              : "text-gray-500",
                                                                    )}
                                                                >
                                                                    {selisih}
                                                                </TableCell>

                                                                <TableCell
                                                                    className={cn(
                                                                        "text-center font-bold",
                                                                        hargaNombok >
                                                                            0
                                                                            ? "text-red-700"
                                                                            : "text-gray-400",
                                                                    )}
                                                                >
                                                                    {hargaNombok >
                                                                    0
                                                                        ? formatRupiah(
                                                                              hargaNombok,
                                                                          )
                                                                        : "-"}
                                                                </TableCell>
                                                            </TableRow>
                                                        );
                                                    },
                                                )}
                                            </TableBody>
                                        </Table>

                                        {/* Summary */}
                                        <div className="mt-3 border rounded-md bg-emerald-50 p-4">
                                            <h3 className="font-bold text-emerald-700 mb-2">
                                                Ringkasan Pembayaran
                                            </h3>

                                            <div className="flex justify-between">
                                                <span>Total Harga</span>
                                                <span>
                                                    {formatRupiah(
                                                        totals.totalHarga,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-emerald-700">
                                                <span>
                                                    Potongan (
                                                    {
                                                        selectedSupplier.charity_rate
                                                    }
                                                    %)
                                                </span>
                                                <span>
                                                    -
                                                    {formatRupiah(
                                                        totals.totalHarga -
                                                            totals.totalBayar,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-primary font-bold">
                                                <span>Total Bayar</span>
                                                <span>
                                                    {formatRupiah(
                                                        totals.totalBayar,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-red-700 font-bold">
                                                <span>Total Nombok</span>
                                                <span>
                                                    {formatRupiah(
                                                        totals.totalNombok,
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex justify-end mt-4 gap-3">
                                            <GrandTotalModal
                                                suppliers={suppliers}
                                                calculateTotals={
                                                    calculateTotals
                                                }
                                                calculateGrandTotal={
                                                    calculateGrandTotal
                                                }
                                                formatRupiah={formatRupiah}
                                            />

                                            <Button
                                                className="bg-primary text-white"
                                                disabled={
                                                    lockedSuppliers[
                                                        selectedSupplier.id
                                                    ]
                                                }
                                                onClick={handleSaveAndPrint}
                                            >
                                                Simpan & Cetak
                                            </Button>
                                        </div>

                                        {/* Lock Indicator */}
                                        {lockedSuppliers[
                                            selectedSupplier.id
                                        ] && (
                                            <div className="mt-2 text-red-600 font-bold flex items-center gap-2">
                                                <Lock size={18} /> Data terkunci
                                                — tekan Buka Kunci untuk edit
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    Pilih supplier untuk melihat detail.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </Authenticated>
    );
}
