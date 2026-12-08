import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/Components/ui/accordion";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Checkbox } from "@/Components/ui/checkbox";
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
import { Head } from "@inertiajs/react";
import axios from "axios";
import { useState } from "react";

type MatchedItem = {
    product_id: number;
    name: string;
    old_price: number;
    new_price: number;
    error?: string | null;
    skip?: boolean;
};

type NewItem = {
    name: string;
    category_id: number | null;
    category_name: string;
    price: number;
    barcode_quota: number;
    stock_quantity: number;
    error?: string | null;
    skip?: boolean;
};

type InvalidRow = { row: number; reason: string };

type VendorGroup = {
    supplier_id: number;
    supplier_name: string;
    matched: MatchedItem[];
    new_items: NewItem[];
    missing_from_import: { product_id: number; name: string }[];
};

type Category = { id: number; name: string };

export default function ImportMenu({
    auth,
    currentYear = new Date().getFullYear(),
    defaultTargetYear = new Date().getFullYear(),
}: {
    auth: any;
    currentYear?: number;
    defaultTargetYear?: number;
}) {
    const [targetYear, setTargetYear] = useState<number>(defaultTargetYear);
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [vendors, setVendors] = useState<VendorGroup[]>([]);
    const [unmatchedVendors, setUnmatchedVendors] = useState<any[]>([]);
    const [invalidRows, setInvalidRows] = useState<InvalidRow[]>([]);
    const [warnings, setWarnings] = useState<string[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [hasPreviewed, setHasPreviewed] = useState(false);

    const handlePreview = async () => {
        if (!file) {
            toast({
                title: "Error",
                description: "Pilih file Excel/CSV terlebih dahulu",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("year", String(targetYear));

            const response = await axios.post(
                route("backsite.supplier.import.preview"),
                formData,
                { headers: { "Content-Type": "multipart/form-data" } },
            );

            // Rows flagged with a validation error start pre-checked as
            // "skip" so a careless Save can't push through bad data - staff
            // must fix the value AND manually un-skip the row.
            const vendorsWithDefaults: VendorGroup[] = (
                response.data.vendors || []
            ).map((v: VendorGroup) => ({
                ...v,
                matched: v.matched.map((m) => ({
                    ...m,
                    skip: !!m.error,
                })),
                new_items: v.new_items.map((n) => ({
                    ...n,
                    skip: !!n.error,
                })),
            }));

            setVendors(vendorsWithDefaults);
            setUnmatchedVendors(response.data.unmatched_vendors || []);
            setInvalidRows(response.data.invalid_rows || []);
            setWarnings(response.data.warnings || []);
            setCategories(response.data.categories || []);
            setHasPreviewed(true);
        } catch (error: any) {
            toast({
                title: "Error",
                description:
                    error.response?.data?.message ||
                    "Gagal membaca file. Pastikan format kolom sesuai.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const updateMatched = (
        supplierId: number,
        productId: number,
        patch: Partial<MatchedItem>,
    ) => {
        setVendors((prev) =>
            prev.map((v) =>
                v.supplier_id !== supplierId
                    ? v
                    : {
                          ...v,
                          matched: v.matched.map((m) =>
                              m.product_id === productId
                                  ? { ...m, ...patch }
                                  : m,
                          ),
                      },
            ),
        );
    };

    const updateNewItem = (
        supplierId: number,
        index: number,
        patch: Partial<NewItem>,
    ) => {
        setVendors((prev) =>
            prev.map((v) =>
                v.supplier_id !== supplierId
                    ? v
                    : {
                          ...v,
                          new_items: v.new_items.map((n, i) =>
                              i === index ? { ...n, ...patch } : n,
                          ),
                      },
            ),
        );
    };

    const handleSave = async () => {
        const items: any[] = [];

        vendors.forEach((v) => {
            v.matched.forEach((m) => {
                if (!m.skip) {
                    items.push({
                        action: "update",
                        supplier_id: v.supplier_id,
                        product_id: m.product_id,
                        price: m.new_price,
                    });
                }
            });
            v.new_items.forEach((n) => {
                if (!n.skip) {
                    items.push({
                        action: "create",
                        supplier_id: v.supplier_id,
                        name: n.name,
                        category_id: n.category_id,
                        price: n.price,
                        barcode_quota: n.barcode_quota,
                        stock_quantity: n.stock_quantity,
                    });
                }
            });
        });

        if (items.length === 0) {
            toast({
                title: "Tidak ada perubahan",
                description: "Tidak ada item yang akan disimpan.",
                variant: "destructive",
            });
            return;
        }

        setSaving(true);
        try {
            const response = await axios.post(
                route("backsite.supplier.import.commit"),
                { items },
            );

            toast({
                title: "Success",
                description: response.data.message,
            });

            setVendors([]);
            setUnmatchedVendors([]);
            setInvalidRows([]);
            setWarnings([]);
            setHasPreviewed(false);
            setFile(null);
        } catch (error: any) {
            toast({
                title: "Error",
                description:
                    error.response?.data?.message ||
                    "Gagal menyimpan hasil import.",
                variant: "destructive",
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Import Menu (Excel)
                </h2>
            }
        >
            <Head title="Import Menu" />
            <div className="my-4 mx-auto px-4 max-w-6xl">
                <div className="bg-white overflow-hidden shadow-sm rounded-lg p-4 space-y-4">
                    <div className="border border-blue-200 bg-blue-50 rounded-md p-3 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-blue-800 flex-1 min-w-[240px]">
                            Unduh template dulu — nama vendor &amp; menu yang
                            sudah ada di sistem pada tahun terpilih otomatis terisi, dan kolom vendor/jenis punya
                            dropdown supaya tidak salah ketik.
                        </p>
                        <div className="flex items-center gap-2">
                            <Select
                                value={String(targetYear)}
                                onValueChange={(val) => setTargetYear(Number(val))}
                            >
                                <SelectTrigger className="w-36 h-9 bg-white">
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
                            <a
                                href={route("backsite.supplier.import.template", {
                                    year: targetYear,
                                })}
                            >
                                <Button variant="outline" size="sm">
                                    Download Template {targetYear}
                                </Button>
                            </a>
                        </div>
                    </div>

                    <div className="flex items-end gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                File menu (kolom: no vendor, nama vendor,
                                menu, jenis, harga)
                            </label>
                            <Input
                                type="file"
                                accept=".csv,.txt,.xlsx"
                                onChange={(e) =>
                                    setFile(e.target.files?.[0] ?? null)
                                }
                            />
                        </div>
                        <Button onClick={handlePreview} disabled={loading}>
                            {loading ? "Membaca..." : "Preview"}
                        </Button>
                    </div>

                    {hasPreviewed && (
                        <>
                            {unmatchedVendors.length > 0 && (
                                <div className="border border-red-300 bg-red-50 rounded-md p-3">
                                    <p className="font-semibold text-red-700 mb-1">
                                        Vendor tidak dikenali (tidak akan
                                        diproses):
                                    </p>
                                    <ul className="text-sm text-red-600 list-disc pl-5">
                                        {unmatchedVendors.map((u, i) => (
                                            <li key={i}>
                                                Baris {u.row}: no "
                                                {u.no_vendor}", nama "
                                                {u.nama_vendor}" (menu: "
                                                {u.menu}")
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {invalidRows.length > 0 && (
                                <div className="border border-red-300 bg-red-50 rounded-md p-3">
                                    <p className="font-semibold text-red-700 mb-1">
                                        Baris tidak valid (diabaikan):
                                    </p>
                                    <ul className="text-sm text-red-600 list-disc pl-5">
                                        {invalidRows.map((r, i) => (
                                            <li key={i}>
                                                Baris {r.row}: {r.reason}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {warnings.length > 0 && (
                                <div className="border border-yellow-300 bg-yellow-50 rounded-md p-3">
                                    <p className="font-semibold text-yellow-700 mb-1">
                                        Peringatan:
                                    </p>
                                    <ul className="text-sm text-yellow-700 list-disc pl-5">
                                        {warnings.map((w, i) => (
                                            <li key={i}>{w}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <Accordion type="multiple" className="w-full">
                                {vendors.map((v) => (
                                    <AccordionItem
                                        key={v.supplier_id}
                                        value={`supplier-${v.supplier_id}`}
                                    >
                                        <AccordionTrigger>
                                            {v.supplier_name} —{" "}
                                            {v.matched.length} item lama,{" "}
                                            {v.new_items.length} item baru
                                        </AccordionTrigger>
                                        <AccordionContent className="space-y-4">
                                            {v.matched.length > 0 && (
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>
                                                                Nama
                                                            </TableHead>
                                                            <TableHead>
                                                                Harga Lama
                                                            </TableHead>
                                                            <TableHead>
                                                                Harga Baru
                                                            </TableHead>
                                                            <TableHead>
                                                                Lewati
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {v.matched.map((m) => (
                                                            <TableRow
                                                                key={
                                                                    m.product_id
                                                                }
                                                                className={
                                                                    m.error
                                                                        ? "bg-red-50"
                                                                        : ""
                                                                }
                                                            >
                                                                <TableCell>
                                                                    {m.name}
                                                                    {m.error && (
                                                                        <p className="text-xs text-red-600 mt-1">
                                                                            {
                                                                                m.error
                                                                            }
                                                                        </p>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {
                                                                        m.old_price
                                                                    }
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Input
                                                                        type="number"
                                                                        className="w-32"
                                                                        value={
                                                                            m.new_price
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            updateMatched(
                                                                                v.supplier_id,
                                                                                m.product_id,
                                                                                {
                                                                                    new_price:
                                                                                        Number(
                                                                                            e
                                                                                                .target
                                                                                                .value,
                                                                                        ),
                                                                                },
                                                                            )
                                                                        }
                                                                    />
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Checkbox
                                                                        checked={
                                                                            !!m.skip
                                                                        }
                                                                        onCheckedChange={(
                                                                            checked,
                                                                        ) =>
                                                                            updateMatched(
                                                                                v.supplier_id,
                                                                                m.product_id,
                                                                                {
                                                                                    skip:
                                                                                        checked ===
                                                                                        true,
                                                                                },
                                                                            )
                                                                        }
                                                                    />
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            )}

                                            {v.new_items.length > 0 && (
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>
                                                                Nama (Baru)
                                                            </TableHead>
                                                            <TableHead>
                                                                Kategori
                                                            </TableHead>
                                                            <TableHead>
                                                                Harga
                                                            </TableHead>
                                                            <TableHead>
                                                                Kuota Barcode
                                                            </TableHead>
                                                            <TableHead>
                                                                Stok Awal
                                                            </TableHead>
                                                            <TableHead>
                                                                Lewati
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {v.new_items.map(
                                                            (n, i) => (
                                                                <TableRow
                                                                    key={i}
                                                                    className={
                                                                        n.error
                                                                            ? "bg-red-50"
                                                                            : ""
                                                                    }
                                                                >
                                                                    <TableCell>
                                                                        {
                                                                            n.name
                                                                        }
                                                                        {n.error && (
                                                                            <p className="text-xs text-red-600 mt-1">
                                                                                {
                                                                                    n.error
                                                                                }
                                                                            </p>
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Select
                                                                            value={
                                                                                n.category_id
                                                                                    ? String(
                                                                                          n.category_id,
                                                                                      )
                                                                                    : undefined
                                                                            }
                                                                            onValueChange={(
                                                                                value,
                                                                            ) =>
                                                                                updateNewItem(
                                                                                    v.supplier_id,
                                                                                    i,
                                                                                    {
                                                                                        category_id:
                                                                                            Number(
                                                                                                value,
                                                                                            ),
                                                                                    },
                                                                                )
                                                                            }
                                                                        >
                                                                            <SelectTrigger className="w-40">
                                                                                <SelectValue
                                                                                    placeholder={
                                                                                        n.category_name ||
                                                                                        "Pilih kategori"
                                                                                    }
                                                                                />
                                                                            </SelectTrigger>
                                                                            <SelectContent>
                                                                                {categories.map(
                                                                                    (
                                                                                        c,
                                                                                    ) => (
                                                                                        <SelectItem
                                                                                            key={
                                                                                                c.id
                                                                                            }
                                                                                            value={String(
                                                                                                c.id,
                                                                                            )}
                                                                                        >
                                                                                            {
                                                                                                c.name
                                                                                            }
                                                                                        </SelectItem>
                                                                                    ),
                                                                                )}
                                                                            </SelectContent>
                                                                        </Select>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Input
                                                                            type="number"
                                                                            className="w-32"
                                                                            value={
                                                                                n.price
                                                                            }
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                updateNewItem(
                                                                                    v.supplier_id,
                                                                                    i,
                                                                                    {
                                                                                        price: Number(
                                                                                            e
                                                                                                .target
                                                                                                .value,
                                                                                        ),
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Input
                                                                            type="number"
                                                                            className="w-20"
                                                                            value={
                                                                                n.barcode_quota
                                                                            }
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                updateNewItem(
                                                                                    v.supplier_id,
                                                                                    i,
                                                                                    {
                                                                                        barcode_quota:
                                                                                            Number(
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                            ),
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Input
                                                                            type="number"
                                                                            className="w-20"
                                                                            value={
                                                                                n.stock_quantity
                                                                            }
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                updateNewItem(
                                                                                    v.supplier_id,
                                                                                    i,
                                                                                    {
                                                                                        stock_quantity:
                                                                                            Number(
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                            ),
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Checkbox
                                                                            checked={
                                                                                !!n.skip
                                                                            }
                                                                            onCheckedChange={(
                                                                                checked,
                                                                            ) =>
                                                                                updateNewItem(
                                                                                    v.supplier_id,
                                                                                    i,
                                                                                    {
                                                                                        skip:
                                                                                            checked ===
                                                                                            true,
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                    </TableCell>
                                                                </TableRow>
                                                            ),
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            )}

                                            {v.missing_from_import.length >
                                                0 && (
                                                <div className="flex flex-wrap gap-2">
                                                    <span className="text-sm text-gray-500">
                                                        Item aktif yang tidak
                                                        muncul di file ini:
                                                    </span>
                                                    {v.missing_from_import.map(
                                                        (m) => (
                                                            <Badge
                                                                key={
                                                                    m.product_id
                                                                }
                                                                variant="outline"
                                                            >
                                                                {m.name}
                                                            </Badge>
                                                        ),
                                                    )}
                                                </div>
                                            )}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>

                            <div className="flex justify-end">
                                <Button
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? "Menyimpan..." : "Simpan"}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </Authenticated>
    );
}
