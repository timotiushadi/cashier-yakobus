import GrandTotalModal from "@/Components/OutSupplierProductTransaction/GrandTotalModal";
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
            console.log(suppliers);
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
    // SUBMIT HANDLER (LOCK SUPPLIER)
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

    useEffect(() => {
        fetchSuppliers();
    }, []);

    return (
        <Authenticated user={auth.user}>
            <Head title="Pengembalian & Bagi Hasil" />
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
                                                        Hak Vendor
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Tercatat Kasir
                                                    </TableHead>
                                                    <TableHead className="text-center">
                                                        Selisih Cafe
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
                                                        const selisihQty =
                                                            nyata - sisaSistem;
                                                        const terjualReal =
                                                            stokAwal - nyata;
                                                        const lane =
                                                            calculateProductLanes(
                                                                p,
                                                                selectedSupplier.charity_rate,
                                                            );

                                                        const locked =
                                                            lockedSuppliers[
                                                                selectedSupplier
                                                                    .id
                                                            ];

                                                        return (
                                                            <TableRow
                                                                key={p.id}
                                                                className={cn(
                                                                    selisihQty <
                                                                        0
                                                                        ? "bg-red-50"
                                                                        : selisihQty >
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

                                                                <TableCell className="text-center text-blue-600 font-bold">
                                                                    {sisaSistem}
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

                                                                <TableCell className="text-center">
                                                                    {formatRupiah(
                                                                        harga,
                                                                    )}
                                                                </TableCell>

                                                                <TableCell className="text-center font-semibold">
                                                                    {terjualReal}
                                                                </TableCell>

                                                                <TableCell className="text-center text-emerald-700 font-bold">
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
                                                                        lane.selisih <
                                                                            0
                                                                            ? "text-red-700"
                                                                            : lane.selisih >
                                                                                0
                                                                              ? "text-green-700"
                                                                              : "text-gray-400",
                                                                    )}
                                                                >
                                                                    {lane.selisih ===
                                                                    0
                                                                        ? "-"
                                                                        : formatRupiah(
                                                                              lane.selisih,
                                                                          )}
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
                                                <span>
                                                    Bruto Terjual Real (hitung
                                                    manual)
                                                </span>
                                                <span>
                                                    {formatRupiah(
                                                        totals.totalBruttoReal,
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
                                                        totals.totalBruttoReal -
                                                            totals.totalHakVendor,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-primary font-bold">
                                                <span>
                                                    Hak Vendor (ditransfer)
                                                </span>
                                                <span>
                                                    {formatRupiah(
                                                        totals.totalHakVendor,
                                                    )}
                                                </span>
                                            </div>

                                            <Separator className="my-2" />

                                            <div className="flex justify-between text-blue-700">
                                                <span>
                                                    Tercatat Kasir (masuk laci /
                                                    QRIS)
                                                </span>
                                                <span>
                                                    {formatRupiah(
                                                        totals.totalTercatat,
                                                    )}
                                                </span>
                                            </div>

                                            <div
                                                className={cn(
                                                    "flex justify-between font-bold",
                                                    totals.totalSelisih < 0
                                                        ? "text-red-700"
                                                        : totals.totalSelisih >
                                                            0
                                                          ? "text-green-700"
                                                          : "text-gray-500",
                                                )}
                                            >
                                                <span>
                                                    Selisih Cafe (
                                                    {totals.totalSelisih < 0
                                                        ? "minus"
                                                        : totals.totalSelisih >
                                                            0
                                                          ? "lebih"
                                                          : "sama"}
                                                    )
                                                </span>
                                                <span>
                                                    {formatRupiah(
                                                        totals.totalSelisih,
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex justify-end mt-4 gap-3">
                                            <GrandTotalModal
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
