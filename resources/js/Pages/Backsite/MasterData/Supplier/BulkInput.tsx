import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Checkbox } from "@/Components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/Components/ui/dialog";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";
import axios from "axios";
import {
    ArrowLeft,
    Copy,
    Download,
    FileSpreadsheet,
    Pencil,
    Plus,
    Search,
    Trash2,
    Upload,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface ProductCategory {
    id: number;
    name: string;
}

interface EditableProduct {
    key: string;
    name: string;
    category_id: number;
    selling_price: number | "";
    barcode_quota: number | "";
    is_selling: boolean;
}

interface SupplierRow {
    key: string;
    source_supplier_id: number | null;
    products: EditableProduct[];
    selected: boolean;
    no: number | "";
    name: string;
    contact: string;
    address: string;
    charity_rate: number;
    bca_account_number: string;
    bca_account_name: string;
    is_active: boolean;
    isNew?: boolean;
}

interface SourceProduct {
    id: number;
    supplier_id: number;
    category_id: number;
    name: string;
    selling_price: number;
    return_price: number;
    barcode_quota: number;
    is_selling: boolean;
}

interface SourceSupplier {
    id: number;
    no: number;
    year: number;
    name: string;
    contact: string;
    address: string;
    charity_rate: number;
    bca_account_number: string | null;
    bca_account_name: string | null;
    is_active: boolean;
    product_count?: number;
    product?: SourceProduct[];
}

interface BulkInputProps {
    auth: any;
    currentYear: number;
    defaultTargetYear: number;
    availableSourceYears?: number[];
    availableTargetYears?: number[];
    maxVendorNo: number;
    sourceSuppliers: SourceSupplier[];
    categories: ProductCategory[];
    usedTargetNumbers: number[];
}

export default function SupplierBulkInput({
    auth,
    currentYear,
    defaultTargetYear,
    availableSourceYears,
    availableTargetYears,
    maxVendorNo: initialMaxVendorNo,
    sourceSuppliers,
    categories = [],
    usedTargetNumbers: initialUsedNumbers,
}: BulkInputProps) {
    const [sourceYear, setSourceYear] = useState<number>(currentYear);
    const [targetYear, setTargetYear] = useState<number>(defaultTargetYear);
    const [loadingSource, setLoadingSource] = useState(false);
    const [maxVendorNo, setMaxVendorNo] = useState<number>(
        initialMaxVendorNo ?? (defaultTargetYear >= 2027 ? 150 : 100),
    );
    const [usedNumbers, setUsedNumbers] = useState<number[]>(initialUsedNumbers);
    const [saving, setSaving] = useState(false);

    const sourceYearOptions = useMemo(
        () =>
            availableSourceYears && availableSourceYears.length > 0
                ? availableSourceYears
                : [currentYear],
        [availableSourceYears, currentYear],
    );

    const targetYearOptions = useMemo(
        () =>
            availableTargetYears && availableTargetYears.length > 0
                ? availableTargetYears
                : [currentYear, currentYear + 1, currentYear + 2, currentYear + 3],
        [availableTargetYears, currentYear],
    );

    // Simplified filter & copy options
    const [searchQuery, setSearchQuery] = useState("");
    const [onlyAvailable, setOnlyAvailable] = useState(false);
    const [copyProducts, setCopyProducts] = useState(true);
    const [defaultActiveStatus, setDefaultActiveStatus] = useState<
        "active" | "inactive"
    >("inactive");

    // Menu edit popup state
    const [editingMenuRowKey, setEditingMenuRowKey] = useState<string | null>(
        null,
    );
    const [menuDraft, setMenuDraft] = useState<EditableProduct[]>([]);

    const defaultCategoryId = categories[0]?.id ?? 1;

    const mapSourceSuppliersToRows = (
        list: SourceSupplier[],
        used: number[],
        activeStatus: "active" | "inactive",
    ): SupplierRow[] =>
        list.map((s) => ({
            key: `src-${s.id}`,
            source_supplier_id: s.id,
            products: (s.product ?? []).map((p) => ({
                key: `prod-${p.id}`,
                name: p.name,
                category_id: Number(p.category_id ?? defaultCategoryId),
                selling_price: Number(p.selling_price ?? 0),
                barcode_quota: Number(p.barcode_quota ?? 1),
                is_selling: Boolean(p.is_selling ?? true),
            })),
            selected: !used.includes(Number(s.no)),
            no: Number(s.no),
            name: s.name,
            contact: s.contact ?? "-",
            address: s.address ?? "-",
            charity_rate: Number(s.charity_rate ?? 10),
            bca_account_number: s.bca_account_number ?? "",
            bca_account_name: s.bca_account_name ?? "",
            is_active: activeStatus === "active",
            isNew: false,
        }));

    // Web form rows (pre-populated from default source year's suppliers)
    const [rows, setRows] = useState<SupplierRow[]>(() =>
        mapSourceSuppliersToRows(
            sourceSuppliers,
            initialUsedNumbers,
            defaultActiveStatus,
        ),
    );

    const handleSourceYearChange = async (newSourceYear: number) => {
        setSourceYear(newSourceYear);
        setLoadingSource(true);
        try {
            const res = await axios.get(
                route("backsite.supplier.bulk.source-suppliers"),
                { params: { source_year: newSourceYear } },
            );
            const list: SourceSupplier[] = res.data?.suppliers ?? [];
            setRows(
                mapSourceSuppliersToRows(
                    list,
                    usedNumbers,
                    defaultActiveStatus,
                ),
            );
        } catch {
            toast({
                variant: "destructive",
                title: "Gagal Memuat Data",
                description: `Gagal memuat daftar vendor dari tahun ${newSourceYear}.`,
            });
        } finally {
            setLoadingSource(false);
        }
    };

    // Excel import state
    const [file, setFile] = useState<File | null>(null);
    const [previewing, setPreviewing] = useState(false);
    const [excelValidRows, setExcelValidRows] = useState<any[]>([]);
    const [excelInvalidRows, setExcelInvalidRows] = useState<
        { row: number; reason: string }[]
    >([]);
    const [hasPreviewed, setHasPreviewed] = useState(false);

    // Refresh available numbers & max limit whenever target year changes
    useEffect(() => {
        axios
            .get(route("api.supplier.available-number"), {
                params: { year: targetYear },
            })
            .then((res) => {
                const maxNo: number =
                    res.data?.max_no ?? (targetYear >= 2027 ? 150 : 100);
                const available: number[] = res.data?.numbers ?? [];
                const used: number[] = [];
                for (let n = 1; n <= maxNo; n++) {
                    if (!available.includes(n)) used.push(n);
                }
                setMaxVendorNo(maxNo);
                setUsedNumbers(used);
            })
            .catch(() => {
                setMaxVendorNo(targetYear >= 2027 ? 150 : 100);
            });
    }, [targetYear]);

    const usedSet = useMemo(() => new Set(usedNumbers), [usedNumbers]);

    const filteredRows = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return rows.filter((r) => {
            if (onlyAvailable && typeof r.no === "number" && usedSet.has(r.no)) {
                return false;
            }
            if (!q) return true;
            return (
                r.name.toLowerCase().includes(q) ||
                String(r.no).includes(q) ||
                r.contact.toLowerCase().includes(q)
            );
        });
    }, [rows, searchQuery, onlyAvailable, usedSet]);

    const selectedRows = useMemo(
        () => rows.filter((r) => r.selected),
        [rows],
    );

    const totalMenusToCopy = useMemo(() => {
        return selectedRows.reduce((sum, r) => {
            if (!copyProducts && !r.isNew) return sum;
            return sum + r.products.length;
        }, 0);
    }, [selectedRows, copyProducts]);

    const duplicateNumbersInSelection = useMemo(() => {
        const counts = new Map<number, number>();
        selectedRows.forEach((r) => {
            if (typeof r.no === "number") {
                counts.set(r.no, (counts.get(r.no) ?? 0) + 1);
            }
        });
        return new Set(
            Array.from(counts.entries())
                .filter(([, count]) => count > 1)
                .map(([no]) => no),
        );
    }, [selectedRows]);

    const toggleAllFiltered = (checked: boolean) => {
        const visibleKeys = new Set(filteredRows.map((r) => r.key));
        setRows((prev) =>
            prev.map((r) => {
                if (!visibleKeys.has(r.key)) return r;
                if (checked && typeof r.no === "number" && usedSet.has(r.no)) {
                    return { ...r, selected: false };
                }
                return { ...r, selected: checked };
            }),
        );
    };

    const applyDefaultStatusToAll = (status: "active" | "inactive") => {
        setDefaultActiveStatus(status);
        const isActive = status === "active";
        setRows((prev) => prev.map((r) => ({ ...r, is_active: isActive })));
    };

    const updateRow = (key: string, patch: Partial<SupplierRow>) => {
        setRows((prev) =>
            prev.map((r) => (r.key === key ? { ...r, ...patch } : r)),
        );
    };

    const addEmptyRow = () => {
        const occupied = new Set([
            ...usedNumbers,
            ...rows
                .map((r) => r.no)
                .filter((n): n is number => typeof n === "number"),
        ]);
        let nextNo: number | "" = "";
        for (let n = 1; n <= maxVendorNo; n++) {
            if (!occupied.has(n)) {
                nextNo = n;
                break;
            }
        }

        setRows((prev) => [
            {
                key: `new-${Date.now()}-${Math.random()}`,
                source_supplier_id: null,
                products: [],
                selected: true,
                no: nextNo,
                name: "",
                contact: "-",
                address: "-",
                charity_rate: 10,
                bca_account_number: "",
                bca_account_name: "",
                is_active: defaultActiveStatus === "active",
                isNew: true,
            },
            ...prev,
        ]);
    };

    const editingVendorRow = useMemo(
        () => rows.find((r) => r.key === editingMenuRowKey) ?? null,
        [rows, editingMenuRowKey],
    );

    const openMenuPopup = (row: SupplierRow) => {
        setEditingMenuRowKey(row.key);
        setMenuDraft(row.products.map((p) => ({ ...p })));
    };

    const addMenuDraftRow = () => {
        setMenuDraft((prev) => [
            ...prev,
            {
                key: `new-prod-${Date.now()}-${Math.random()}`,
                name: "",
                category_id: defaultCategoryId,
                selling_price: "",
                barcode_quota: 1,
                is_selling: true,
            },
        ]);
    };

    const updateMenuDraftRow = (
        key: string,
        patch: Partial<EditableProduct>,
    ) => {
        setMenuDraft((prev) =>
            prev.map((p) => (p.key === key ? { ...p, ...patch } : p)),
        );
    };

    const removeMenuDraftRow = (key: string) => {
        setMenuDraft((prev) => prev.filter((p) => p.key !== key));
    };

    const saveMenuPopup = () => {
        if (!editingMenuRowKey) return;
        const invalid = menuDraft.find(
            (p) =>
                !p.name.trim() ||
                !p.category_id ||
                p.selling_price === "" ||
                Number(p.selling_price) < 1,
        );
        if (invalid) {
            toast({
                variant: "destructive",
                title: "Menu belum valid",
                description:
                    "Pastikan setiap menu memiliki nama, kategori, dan harga jual lebih dari 0.",
            });
            return;
        }

        updateRow(editingMenuRowKey, {
            products: menuDraft.map((p) => ({
                ...p,
                name: p.name.trim(),
                selling_price: Number(p.selling_price),
                barcode_quota: Math.max(1, Number(p.barcode_quota) || 1),
            })),
        });
        setEditingMenuRowKey(null);
    };

    const removeRow = (key: string) => {
        setRows((prev) => prev.filter((r) => r.key !== key));
    };

    const handleWebSubmit = async () => {
        if (selectedRows.length === 0) {
            toast({
                variant: "destructive",
                title: "Belum ada vendor dipilih",
                description: "Pilih minimal 1 vendor untuk disimpan.",
            });
            return;
        }

        const invalid = selectedRows.find(
            (r) =>
                r.no === "" ||
                r.no < 1 ||
                r.no > maxVendorNo ||
                !r.name.trim() ||
                usedSet.has(Number(r.no)) ||
                duplicateNumbersInSelection.has(Number(r.no)),
        );

        if (invalid) {
            toast({
                variant: "destructive",
                title: "Data belum valid",
                description: `Pastikan semua vendor terpilih punya nomor (1-${maxVendorNo}) yang unik dan belum terpakai di tahun ${targetYear}, serta nama tidak kosong.`,
            });
            return;
        }

        setSaving(true);
        try {
            const shouldCopyAnyProducts =
                copyProducts ||
                selectedRows.some((r) => r.isNew && r.products.length > 0);

            const res = await axios.post(route("backsite.supplier.bulk.store"), {
                year: targetYear,
                copy_products: shouldCopyAnyProducts,
                suppliers: selectedRows.map((r) => ({
                    source_supplier_id: r.source_supplier_id,
                    no: Number(r.no),
                    name: r.name.trim(),
                    contact: r.contact.trim() || "-",
                    address: r.address.trim() || "-",
                    charity_rate: Number(r.charity_rate) || 0,
                    bca_account_number: r.bca_account_number.trim() || null,
                    bca_account_name: r.bca_account_name.trim() || null,
                    is_active: r.is_active,
                    products:
                        copyProducts || r.isNew
                            ? r.products.map((p) => ({
                                  name: p.name.trim(),
                                  category_id: Number(p.category_id),
                                  selling_price: Number(p.selling_price),
                                  barcode_quota: Math.max(
                                      1,
                                      Number(p.barcode_quota) || 1,
                                  ),
                                  is_selling: p.is_selling,
                              }))
                            : [],
                })),
            });

            toast({
                title: "Berhasil",
                description:
                    res.data?.message || "Data vendor berhasil disalin & disimpan.",
            });
            router.visit(route("backsite.supplier.index"));
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Menyimpan",
                description:
                    err.response?.data?.message ||
                    "Terjadi kesalahan saat menyimpan data vendor.",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleExcelPreview = async () => {
        if (!file) {
            toast({
                variant: "destructive",
                title: "Pilih File",
                description: "Pilih file Excel terlebih dahulu.",
            });
            return;
        }

        setPreviewing(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("year", String(targetYear));

            const res = await axios.post(
                route("backsite.supplier.bulk.preview"),
                formData,
                { headers: { "Content-Type": "multipart/form-data" } },
            );

            setExcelValidRows(res.data?.valid_rows || []);
            setExcelInvalidRows(res.data?.invalid_rows || []);
            setHasPreviewed(true);
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Preview",
                description:
                    err.response?.data?.message ||
                    "Gagal membaca file Excel vendor.",
            });
        } finally {
            setPreviewing(false);
        }
    };

    const handleExcelCommit = async () => {
        if (excelValidRows.length === 0) return;

        setSaving(true);
        try {
            const res = await axios.post(route("backsite.supplier.bulk.store"), {
                year: targetYear,
                suppliers: excelValidRows,
            });

            toast({
                title: "Berhasil",
                description:
                    res.data?.message || "Import vendor berhasil disimpan.",
            });
            router.visit(route("backsite.supplier.index"));
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Gagal Menyimpan",
                description:
                    err.response?.data?.message ||
                    "Terjadi kesalahan saat menyimpan hasil import.",
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Authenticated
            user={auth.user}
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link href={route("backsite.supplier.index")}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-1" />
                                Kembali
                            </Button>
                        </Link>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                Copy & Bulk Input Vendor
                            </h2>
                            <p className="text-xs text-gray-500">
                                Salin vendor dari tahun sumber ke tahun target,
                                edit langsung, lalu simpan.
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Batas No: 1–{maxVendorNo}
                        </Badge>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                                Dari Tahun:
                            </span>
                            <Select
                                value={String(sourceYear)}
                                onValueChange={(val) =>
                                    handleSourceYearChange(Number(val))
                                }
                                disabled={loadingSource}
                            >
                                <SelectTrigger className="w-24 h-9 bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {sourceYearOptions.map((yr) => (
                                        <SelectItem key={yr} value={String(yr)}>
                                            {yr}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                                Ke Tahun:
                            </span>
                            <Select
                                value={String(targetYear)}
                                onValueChange={(val) =>
                                    setTargetYear(Number(val))
                                }
                            >
                                <SelectTrigger className="w-24 h-9 bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {targetYearOptions.map((yr) => (
                                        <SelectItem key={yr} value={String(yr)}>
                                            {yr}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Copy & Bulk Input Vendor" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <Tabs defaultValue="copy" className="space-y-4">
                        <TabsList>
                            <TabsTrigger value="copy" className="gap-1.5">
                                <Copy className="h-4 w-4" />
                                Copy Vendor {sourceYear} → {targetYear}
                            </TabsTrigger>
                            <TabsTrigger value="excel" className="gap-1.5">
                                <FileSpreadsheet className="h-4 w-4" />
                                Import dari Excel
                            </TabsTrigger>
                        </TabsList>

                        {/* TAB 1: SIMPLIFIED COPY & EDIT FLOW */}
                        <TabsContent value="copy" className="space-y-4">
                            {/* Step 1 & 2 Controls */}
                            <div className="bg-white rounded-lg border p-4 shadow-sm space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
                                        <div className="relative flex-1 max-w-sm">
                                            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                            <Input
                                                value={searchQuery}
                                                onChange={(e) =>
                                                    setSearchQuery(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Cari nama, no vendor, atau kontak..."
                                                className="pl-9 h-9"
                                            />
                                        </div>
                                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                            <Checkbox
                                                checked={onlyAvailable}
                                                onCheckedChange={(v) =>
                                                    setOnlyAvailable(Boolean(v))
                                                }
                                            />
                                            Hanya nomor yang belum terpakai di{" "}
                                            {targetYear}
                                        </label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                toggleAllFiltered(true)
                                            }
                                        >
                                            Pilih Semua
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                toggleAllFiltered(false)
                                            }
                                        >
                                            Batal Pilih
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addEmptyRow}
                                        >
                                            <Plus className="h-4 w-4 mr-1" />
                                            Tambah Vendor Baru
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t text-sm">
                                    <label className="flex items-center gap-2 text-gray-800 font-medium cursor-pointer">
                                        <Checkbox
                                            checked={copyProducts}
                                            onCheckedChange={(v) =>
                                                setCopyProducts(Boolean(v))
                                            }
                                        />
                                        Ikut salin menu/produk dari{" "}
                                        {sourceYear} (otomatis buat barcode
                                        baru)
                                    </label>

                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-600">
                                            Status awal di {targetYear}:
                                        </span>
                                        <Select
                                            value={defaultActiveStatus}
                                            onValueChange={(
                                                val: "active" | "inactive",
                                            ) => applyDefaultStatusToAll(val)}
                                        >
                                            <SelectTrigger className="w-56 h-8 bg-white">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="inactive">
                                                    Nonaktif dulu (edit & cetak
                                                    QR dulu)
                                                </SelectItem>
                                                <SelectItem value="active">
                                                    Langsung Aktif
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Step 3: Clean Editable Table */}
                            <div className="bg-white rounded-lg border shadow-sm overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gray-50">
                                            <TableHead className="w-10 text-center">
                                                Pilih
                                            </TableHead>
                                            <TableHead className="w-24">
                                                No (1-{maxVendorNo})
                                            </TableHead>
                                            <TableHead className="min-w-[180px]">
                                                Nama Vendor
                                            </TableHead>
                                            <TableHead className="min-w-[130px]">
                                                Kontak
                                            </TableHead>
                                            <TableHead className="min-w-[180px]">
                                                Alamat
                                            </TableHead>
                                            <TableHead className="w-20">
                                                Komisi %
                                            </TableHead>
                                            <TableHead className="min-w-[120px]">
                                                No. Rek BCA
                                            </TableHead>
                                            <TableHead className="min-w-[140px]">
                                                Nama Rek BCA
                                            </TableHead>
                                            <TableHead className="w-20 text-center">
                                                Menu
                                            </TableHead>
                                            <TableHead className="w-24 text-center">
                                                Status
                                            </TableHead>
                                            <TableHead className="w-12" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loadingSource ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={11}
                                                    className="text-center py-8 text-gray-500"
                                                >
                                                    Memuat data vendor tahun{" "}
                                                    {sourceYear}...
                                                </TableCell>
                                            </TableRow>
                                        ) : filteredRows.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={11}
                                                    className="text-center py-8 text-gray-500"
                                                >
                                                    Tidak ada vendor yang cocok
                                                    dengan filter.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredRows.map((row) => {
                                                const noNum =
                                                    typeof row.no === "number"
                                                        ? row.no
                                                        : null;
                                                const isUsed =
                                                    noNum !== null &&
                                                    usedSet.has(noNum);
                                                const isDup =
                                                    row.selected &&
                                                    noNum !== null &&
                                                    duplicateNumbersInSelection.has(
                                                        noNum,
                                                    );
                                                const outOfRange =
                                                    noNum !== null &&
                                                    (noNum < 1 ||
                                                        noNum > maxVendorNo);

                                                return (
                                                    <TableRow
                                                        key={row.key}
                                                        className={
                                                            isUsed
                                                                ? "bg-gray-50 opacity-70"
                                                                : row.selected
                                                                  ? "bg-blue-50/30"
                                                                  : ""
                                                        }
                                                    >
                                                        <TableCell className="text-center">
                                                            <Checkbox
                                                                checked={
                                                                    row.selected
                                                                }
                                                                disabled={
                                                                    isUsed
                                                                }
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            selected:
                                                                                Boolean(
                                                                                    checked,
                                                                                ),
                                                                        },
                                                                    )
                                                                }
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                type="number"
                                                                min={1}
                                                                max={maxVendorNo}
                                                                value={row.no}
                                                                onChange={(e) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            no:
                                                                                e
                                                                                    .target
                                                                                    .value ===
                                                                                ""
                                                                                    ? ""
                                                                                    : Number(
                                                                                          e
                                                                                              .target
                                                                                              .value,
                                                                                      ),
                                                                        },
                                                                    )
                                                                }
                                                                className={`h-8 w-20 ${
                                                                    isUsed ||
                                                                    isDup ||
                                                                    outOfRange
                                                                        ? "border-red-500"
                                                                        : ""
                                                                }`}
                                                            />
                                                            {isUsed && (
                                                                <span className="text-[10px] text-red-600 block">
                                                                    Sudah dipakai
                                                                </span>
                                                            )}
                                                            {isDup && (
                                                                <span className="text-[10px] text-red-600 block">
                                                                    Duplikat
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                value={row.name}
                                                                onChange={(e) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            name: e
                                                                                .target
                                                                                .value,
                                                                        },
                                                                    )
                                                                }
                                                                className="h-8"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                value={
                                                                    row.contact
                                                                }
                                                                onChange={(e) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            contact:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                                className="h-8"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                value={
                                                                    row.address
                                                                }
                                                                onChange={(e) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            address:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                                className="h-8"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                type="number"
                                                                min={0}
                                                                max={100}
                                                                value={
                                                                    row.charity_rate
                                                                }
                                                                onChange={(e) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            charity_rate:
                                                                                Number(
                                                                                    e
                                                                                        .target
                                                                                        .value,
                                                                                ),
                                                                        },
                                                                    )
                                                                }
                                                                className="h-8 w-16"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                value={
                                                                    row.bca_account_number
                                                                }
                                                                onChange={(e) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            bca_account_number:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                                className="h-8"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Input
                                                                value={
                                                                    row.bca_account_name
                                                                }
                                                                onChange={(e) =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            bca_account_name:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                                className="h-8"
                                                            />
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-7 px-2 text-xs gap-1"
                                                                onClick={() =>
                                                                    openMenuPopup(
                                                                        row,
                                                                    )
                                                                }
                                                            >
                                                                <Pencil className="h-3 w-3" />
                                                                {row.products
                                                                    .length > 0
                                                                    ? `${row.products.length} menu`
                                                                    : "Tambah Menu"}
                                                            </Button>
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateRow(
                                                                        row.key,
                                                                        {
                                                                            is_active:
                                                                                !row.is_active,
                                                                        },
                                                                    )
                                                                }
                                                            >
                                                                <Badge
                                                                    variant={
                                                                        row.is_active
                                                                            ? "default"
                                                                            : "secondary"
                                                                    }
                                                                >
                                                                    {row.is_active
                                                                        ? "Aktif"
                                                                        : "Nonaktif"}
                                                                </Badge>
                                                            </button>
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            {row.isNew && (
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        removeRow(
                                                                            row.key,
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                                </Button>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Sticky Action Footer */}
                            <div className="bg-white rounded-lg border p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
                                <div className="text-sm text-gray-700">
                                    <span className="font-semibold">
                                        {selectedRows.length} vendor
                                    </span>{" "}
                                    dipilih untuk tahun{" "}
                                    <span className="font-semibold">
                                        {targetYear}
                                    </span>
                                    {copyProducts && totalMenusToCopy > 0 && (
                                        <span className="text-blue-700 ml-1">
                                            (+ {totalMenusToCopy} menu ikut
                                            disalin)
                                        </span>
                                    )}
                                </div>
                                <Button
                                    type="button"
                                    onClick={handleWebSubmit}
                                    disabled={
                                        saving || selectedRows.length === 0
                                    }
                                >
                                    {saving
                                        ? "Menyimpan..."
                                        : `Simpan ${selectedRows.length} Vendor ke ${targetYear}`}
                                </Button>
                            </div>
                        </TabsContent>

                        {/* TAB 2: EXCEL IMPORT */}
                        <TabsContent value="excel" className="space-y-4">
                            <div className="bg-white rounded-lg border p-6 shadow-sm space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h3 className="font-semibold text-base">
                                            Import Vendor dari File Excel
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            Nomor vendor yang diizinkan untuk
                                            tahun {targetYear}: 1–{maxVendorNo}.
                                        </p>
                                    </div>
                                    <a
                                        href={route(
                                            "backsite.supplier.bulk.template",
                                            { source_year: sourceYear },
                                        )}
                                    >
                                        <Button variant="outline" size="sm">
                                            <Download className="h-4 w-4 mr-1" />
                                            Download Template {sourceYear}
                                        </Button>
                                    </a>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <Input
                                        type="file"
                                        accept=".xlsx,.xls,.csv"
                                        onChange={(e) => {
                                            setFile(
                                                e.target.files?.[0] ?? null,
                                            );
                                            setHasPreviewed(false);
                                        }}
                                        className="max-w-md"
                                    />
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={handleExcelPreview}
                                        disabled={!file || previewing}
                                    >
                                        <Upload className="h-4 w-4 mr-1" />
                                        {previewing
                                            ? "Membaca..."
                                            : "Preview Excel"}
                                    </Button>
                                </div>

                                {hasPreviewed && (
                                    <div className="space-y-3 pt-4 border-t">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3 text-sm">
                                                <Badge variant="default">
                                                    Valid:{" "}
                                                    {excelValidRows.length}
                                                </Badge>
                                                <Badge variant="destructive">
                                                    Invalid:{" "}
                                                    {excelInvalidRows.length}
                                                </Badge>
                                            </div>
                                            <Button
                                                type="button"
                                                onClick={handleExcelCommit}
                                                disabled={
                                                    saving ||
                                                    excelValidRows.length === 0
                                                }
                                            >
                                                {saving
                                                    ? "Menyimpan..."
                                                    : `Simpan ${excelValidRows.length} Vendor`}
                                            </Button>
                                        </div>

                                        {excelInvalidRows.length > 0 && (
                                            <div className="bg-red-50 border border-red-200 rounded p-3 text-xs text-red-700 space-y-1 max-h-40 overflow-y-auto">
                                                {excelInvalidRows.map(
                                                    (item, i) => (
                                                        <div key={i}>
                                                            Baris {item.row}:{" "}
                                                            {item.reason}
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Popup Edit Menu per Vendor */}
            <Dialog
                open={editingMenuRowKey !== null}
                onOpenChange={(open) => {
                    if (!open) setEditingMenuRowKey(null);
                }}
            >
                <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>
                            Edit Menu Vendor{" "}
                            {editingVendorRow
                                ? `#${editingVendorRow.no || "-"} — ${editingVendorRow.name || "Vendor Baru"} (Komisi ${editingVendorRow.charity_rate}%)`
                                : ""}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="flex items-center justify-between py-2">
                        <p className="text-xs text-gray-500">
                            Harga setor otomatis dihitung dari Harga Jual
                            dikurangi Komisi ({editingVendorRow?.charity_rate ?? 0}
                            %).
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addMenuDraftRow}
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Tambah Menu
                        </Button>
                    </div>

                    <div className="overflow-y-auto flex-1 border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50">
                                    <TableHead className="min-w-[180px]">
                                        Nama Menu
                                    </TableHead>
                                    <TableHead className="w-40">
                                        Kategori
                                    </TableHead>
                                    <TableHead className="w-32">
                                        Harga Jual
                                    </TableHead>
                                    <TableHead className="w-28 text-right">
                                        Harga Setor
                                    </TableHead>
                                    <TableHead className="w-24">
                                        Kuota QR
                                    </TableHead>
                                    <TableHead className="w-12" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {menuDraft.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="text-center py-6 text-gray-500 text-sm"
                                        >
                                            Belum ada menu. Klik "+ Tambah Menu"
                                            untuk menambahkan.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    menuDraft.map((item) => {
                                        const rate =
                                            editingVendorRow?.charity_rate ?? 0;
                                        const sp = Number(
                                            item.selling_price || 0,
                                        );
                                        const returnPrice = Math.round(
                                            sp * (1 - rate / 100),
                                        );

                                        return (
                                            <TableRow key={item.key}>
                                                <TableCell>
                                                    <Input
                                                        value={item.name}
                                                        onChange={(e) =>
                                                            updateMenuDraftRow(
                                                                item.key,
                                                                {
                                                                    name: e
                                                                        .target
                                                                        .value,
                                                                },
                                                            )
                                                        }
                                                        placeholder="Nama menu..."
                                                        className="h-8"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Select
                                                        value={String(
                                                            item.category_id,
                                                        )}
                                                        onValueChange={(val) =>
                                                            updateMenuDraftRow(
                                                                item.key,
                                                                {
                                                                    category_id:
                                                                        Number(
                                                                            val,
                                                                        ),
                                                                },
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="h-8 bg-white">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {categories.map(
                                                                (cat) => (
                                                                    <SelectItem
                                                                        key={
                                                                            cat.id
                                                                        }
                                                                        value={String(
                                                                            cat.id,
                                                                        )}
                                                                    >
                                                                        {
                                                                            cat.name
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
                                                        min={1}
                                                        value={
                                                            item.selling_price
                                                        }
                                                        onChange={(e) =>
                                                            updateMenuDraftRow(
                                                                item.key,
                                                                {
                                                                    selling_price:
                                                                        e
                                                                            .target
                                                                            .value ===
                                                                        ""
                                                                            ? ""
                                                                            : Number(
                                                                                  e
                                                                                      .target
                                                                                      .value,
                                                                              ),
                                                                },
                                                            )
                                                        }
                                                        className="h-8"
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right text-xs text-gray-600 font-medium">
                                                    Rp{" "}
                                                    {returnPrice.toLocaleString(
                                                        "id-ID",
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        min={1}
                                                        value={
                                                            item.barcode_quota
                                                        }
                                                        onChange={(e) =>
                                                            updateMenuDraftRow(
                                                                item.key,
                                                                {
                                                                    barcode_quota:
                                                                        e
                                                                            .target
                                                                            .value ===
                                                                        ""
                                                                            ? ""
                                                                            : Number(
                                                                                  e
                                                                                      .target
                                                                                      .value,
                                                                              ),
                                                                },
                                                            )
                                                        }
                                                        className="h-8 w-20"
                                                    />
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            removeMenuDraftRow(
                                                                item.key,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <DialogFooter className="pt-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setEditingMenuRowKey(null)}
                        >
                            Batal
                        </Button>
                        <Button type="button" onClick={saveMenuPopup}>
                            Terapkan ({menuDraft.length} menu)
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Authenticated>
    );
}
