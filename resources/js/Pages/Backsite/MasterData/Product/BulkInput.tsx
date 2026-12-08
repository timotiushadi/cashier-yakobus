import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";
import { toast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import axios from "axios";
import { ArrowLeft, Copy, FileSpreadsheet, Plus, Trash2 } from "lucide-react";
import React, { useMemo, useState } from "react";

interface SupplierOption {
    id: number;
    no: number;
    year: number;
    name: string;
    charity_rate: number;
    is_active: boolean;
}

interface CategoryOption {
    id: number;
    name: string;
}

interface ProductDraftRow {
    key: string;
    name: string;
    category_id: string;
    selling_price: string;
    barcode_quota: string;
}

interface BulkInputProps {
    auth: any;
    currentYear: number;
    defaultTargetYear: number;
    suppliers: SupplierOption[];
    categories: CategoryOption[];
}

export default function ProductBulkInput({
    auth,
    currentYear,
    defaultTargetYear,
    suppliers,
    categories,
}: BulkInputProps) {
    const [targetYear, setTargetYear] = useState<number>(defaultTargetYear);
    const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");
    const [loadingSource, setLoadingSource] = useState(false);
    const [saving, setSaving] = useState(false);

    const defaultCategoryId = categories[0]?.id ? String(categories[0].id) : "";

    const createBlankRow = (): ProductDraftRow => ({
        key: `row-${Date.now()}-${Math.random()}`,
        name: "",
        category_id: defaultCategoryId,
        selling_price: "",
        barcode_quota: "1",
    });

    const [rows, setRows] = useState<ProductDraftRow[]>([
        createBlankRow(),
        createBlankRow(),
        createBlankRow(),
    ]);

    const filteredSuppliers = useMemo(
        () => suppliers.filter((s) => Number(s.year) === targetYear),
        [suppliers, targetYear],
    );

    const selectedSupplier = useMemo(
        () =>
            filteredSuppliers.find(
                (s) => String(s.id) === selectedSupplierId,
            ) ?? null,
        [filteredSuppliers, selectedSupplierId],
    );

    const handleYearChange = (val: string) => {
        setTargetYear(Number(val));
        setSelectedSupplierId("");
    };

    const handleCopyFromPreviousYear = async () => {
        if (!selectedSupplierId) {
            toast({
                variant: "destructive",
                title: "Pilih Vendor",
                description: "Pilih vendor target terlebih dahulu.",
            });
            return;
        }

        setLoadingSource(true);
        try {
            const res = await axios.get(
                route("backsite.product.bulk.source-products"),
                {
                    params: {
                        supplier_id: selectedSupplierId,
                        source_year: targetYear - 1,
                    },
                },
            );

            const copied = res.data?.products || [];
            if (copied.length === 0) {
                toast({
                    title: "Tidak ditemukan",
                    description: `Belum ada data menu vendor ini di tahun ${targetYear - 1}.`,
                });
                return;
            }

            setRows(
                copied.map((p: any, idx: number) => ({
                    key: `copy-${idx}-${Date.now()}`,
                    name: p.name ?? "",
                    category_id: p.category_id
                        ? String(p.category_id)
                        : defaultCategoryId,
                    selling_price: String(p.selling_price ?? ""),
                    barcode_quota: String(p.barcode_quota ?? 1),
                })),
            );

            toast({
                title: "Menu Disalin",
                description: `${copied.length} menu dari tahun ${targetYear - 1} dimuat ke tabel.`,
            });
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Menyalin",
                description:
                    err.response?.data?.message ||
                    "Tidak dapat memuat menu tahun sebelumnya.",
            });
        } finally {
            setLoadingSource(false);
        }
    };

    const addRows = (count: number) => {
        setRows((prev) => [
            ...prev,
            ...Array.from({ length: count }, () => createBlankRow()),
        ]);
    };

    const updateRow = (key: string, patch: Partial<ProductDraftRow>) => {
        setRows((prev) =>
            prev.map((r) => (r.key === key ? { ...r, ...patch } : r)),
        );
    };

    const removeRow = (key: string) => {
        setRows((prev) => prev.filter((r) => r.key !== key));
    };

    const validRows = useMemo(
        () =>
            rows.filter(
                (r) =>
                    r.name.trim() !== "" &&
                    r.category_id !== "" &&
                    Number(r.selling_price) > 0,
            ),
        [rows],
    );

    const handleSubmit = async () => {
        if (!selectedSupplierId) {
            toast({
                variant: "destructive",
                title: "Vendor belum dipilih",
                description: "Pilih vendor target terlebih dahulu.",
            });
            return;
        }

        if (validRows.length === 0) {
            toast({
                variant: "destructive",
                title: "Belum ada produk valid",
                description:
                    "Isi minimal 1 baris dengan nama produk, kategori, dan harga > 0.",
            });
            return;
        }

        setSaving(true);
        try {
            const res = await axios.post(route("backsite.product.bulk.store"), {
                supplier_id: Number(selectedSupplierId),
                products: validRows.map((r) => ({
                    name: r.name.trim(),
                    category_id: Number(r.category_id),
                    selling_price: Number(r.selling_price),
                    barcode_quota: Math.max(1, Number(r.barcode_quota) || 1),
                })),
            });

            toast({
                title: "Berhasil",
                description: res.data?.message || "Bulk produk berhasil disimpan.",
            });
            router.visit(route("backsite.product.index"));
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Menyimpan",
                description:
                    err.response?.data?.message ||
                    "Terjadi kesalahan saat menyimpan data produk.",
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Authenticated
            user={auth.user}
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link href={route("backsite.product.index")}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-1" />
                                Kembali
                            </Button>
                        </Link>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Bulk Input Makanan / Produk
                        </h2>
                    </div>
                    <Link href={route("backsite.supplier.import.index")}>
                        <Button variant="outline" size="sm">
                            <FileSpreadsheet className="h-4 w-4 mr-1" />
                            Atau Import Excel (Multi-Vendor)
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Bulk Input Produk" />

            <div className="my-4 mx-auto px-4 max-w-6xl space-y-4">
                <div className="bg-white shadow-sm rounded-lg p-4 space-y-4">
                    {/* Info notice */}
                    <div className="border border-blue-200 bg-blue-50 rounded-md p-3 text-xs text-blue-900 space-y-1">
                        <p>
                            <b>Info Otomatis:</b> Nomor <i>barcode</i> akan di-generate otomatis saat disimpan berdasarkan nomor vendor &amp; tahun target. Stok awal &amp; stok saat ini otomatis diset <b>0</b>.
                        </p>
                        {targetYear > currentYear && (
                            <p>
                                Untuk tahun depan (<b>{targetYear}</b>), produk otomatis berstatus <i>pending_activation</i> (belum dijual di kasir sebelum diaktifkan).
                            </p>
                        )}
                    </div>

                    {/* Vendor & Year selection */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div className="md:col-span-3">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Tahun Target
                            </label>
                            <Select
                                value={String(targetYear)}
                                onValueChange={handleYearChange}
                            >
                                <SelectTrigger className="h-9 bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={String(currentYear)}>
                                        {currentYear} (Tahun Ini)
                                    </SelectItem>
                                    <SelectItem value={String(currentYear + 1)}>
                                        {currentYear + 1} (Tahun Depan)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-5">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Vendor Target ({filteredSuppliers.length} vendor tersedia)
                            </label>
                            <Select
                                value={selectedSupplierId}
                                onValueChange={setSelectedSupplierId}
                            >
                                <SelectTrigger className="h-9 bg-white">
                                    <SelectValue placeholder="Pilih vendor..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {filteredSuppliers.map((s) => (
                                        <SelectItem key={s.id} value={String(s.id)}>
                                            #{s.no} — {s.name} (Komisi {s.charity_rate}%)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-4 flex gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                className="flex-1"
                                disabled={!selectedSupplierId || loadingSource}
                                onClick={handleCopyFromPreviousYear}
                            >
                                <Copy className="h-4 w-4 mr-1" />
                                {loadingSource
                                    ? "Menyalin..."
                                    : `Salin Menu ${targetYear - 1}`}
                            </Button>
                        </div>
                    </div>

                    {filteredSuppliers.length === 0 && (
                        <div className="border border-amber-200 bg-amber-50 rounded-md p-3 flex items-center justify-between text-xs text-amber-900">
                            <span>
                                Belum ada vendor terdaftar untuk tahun <b>{targetYear}</b>. Silakan input vendor tahun {targetYear} terlebih dahulu.
                            </span>
                            <Link href={route("backsite.supplier.bulk.index")}>
                                <Button variant="outline" size="sm">
                                    Bulk Input Vendor
                                </Button>
                            </Link>
                        </div>
                    )}

                    {/* Multi-row table */}
                    <div className="border rounded-md overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-50">
                                <TableRow>
                                    <TableHead className="w-10 text-center">#</TableHead>
                                    <TableHead className="min-w-[220px]">Nama Makanan / Produk</TableHead>
                                    <TableHead className="min-w-[160px]">Kategori</TableHead>
                                    <TableHead className="w-36">Harga Jual (Rp)</TableHead>
                                    <TableHead className="w-32">Kuota Barcode</TableHead>
                                    <TableHead className="w-36 text-right">
                                        Estimasi Kembali
                                    </TableHead>
                                    <TableHead className="w-12"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rows.map((row, idx) => {
                                    const price = Number(row.selling_price) || 0;
                                    const charityRate = selectedSupplier?.charity_rate ?? 0;
                                    const returnPrice = Math.floor(
                                        price * (1 - charityRate / 100),
                                    );

                                    return (
                                        <TableRow key={row.key}>
                                            <TableCell className="text-center text-xs text-muted-foreground">
                                                {idx + 1}
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    value={row.name}
                                                    onChange={(e) =>
                                                        updateRow(row.key, {
                                                            name: e.target.value,
                                                        })
                                                    }
                                                    placeholder="Contoh: Kue Sus"
                                                    className="h-8 text-xs"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Select
                                                    value={row.category_id}
                                                    onValueChange={(val) =>
                                                        updateRow(row.key, {
                                                            category_id: val,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="h-8 text-xs bg-white">
                                                        <SelectValue placeholder="Kategori" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {categories.map((c) => (
                                                            <SelectItem
                                                                key={c.id}
                                                                value={String(c.id)}
                                                            >
                                                                {c.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    value={row.selling_price}
                                                    onChange={(e) =>
                                                        updateRow(row.key, {
                                                            selling_price:
                                                                e.target.value,
                                                        })
                                                    }
                                                    placeholder="0"
                                                    className="h-8 text-xs"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    value={row.barcode_quota}
                                                    onChange={(e) =>
                                                        updateRow(row.key, {
                                                            barcode_quota:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="h-8 text-xs"
                                                />
                                            </TableCell>
                                            <TableCell className="text-right text-xs font-mono text-slate-600">
                                                {price > 0
                                                    ? `Rp ${returnPrice.toLocaleString("id-ID")}`
                                                    : "-"}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 text-red-500"
                                                    onClick={() => removeRow(row.key)}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => addRows(1)}
                            >
                                <Plus className="h-4 w-4 mr-1" />
                                Tambah 1 Baris
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => addRows(5)}
                            >
                                <Plus className="h-4 w-4 mr-1" />
                                Tambah 5 Baris
                            </Button>
                            <Badge variant="secondary">
                                {validRows.length} baris siap disimpan
                            </Badge>
                        </div>

                        <Button
                            onClick={handleSubmit}
                            disabled={
                                saving ||
                                !selectedSupplierId ||
                                validRows.length === 0
                            }
                        >
                            {saving
                                ? "Menyimpan..."
                                : `Simpan ${validRows.length} Produk`}
                        </Button>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
