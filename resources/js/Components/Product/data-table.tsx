import {
    ColumnDef,
    ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    useReactTable,
} from "@tanstack/react-table";

import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";
import { toast } from "@/hooks/use-toast";
import usePermission from "@/hooks/use-permission";
import { Link } from "@inertiajs/react";
import axios from "axios";
import React, { useState } from "react";
import PaginationControls from "../ui/PaginationControls";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";
import ActivateNewPeriodAlert from "./ActivateNewPeriodAlert";
import { isSelling } from "./columns";
import BarcodeSellingDialog from "./BarcodeSellingDialog";
import ResetWithAlert from "./ResetWithAlert";
import SellingHeader, { BulkSellingPayload } from "./SellingHeader";
import YearFilterButtons from "./YearFilterButton";

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    onRefresh: () => void;
    onRowClick?: (row: TData) => void;
}

export function DataTable<TData, TValue>({
    columns,
    data,
    onRefresh,
    onRowClick,
}: DataTableProps<TData, TValue>) {
    const { can } = usePermission();
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [isUpdating, setIsUpdating] = useState(false);
    const [yearFilter, setYearFilter] = useState<number | null>(null);
    const [globalFilter, setGlobalFilter] = useState("");

    const getSupplierYear = (item: any) =>
        Number(item.supplier?.year) || null;

    const filteredData = React.useMemo(() => {
        if (!yearFilter) return data;

        return data.filter((item) => getSupplierYear(item) === yearFilter);
    }, [data, yearFilter]);

    const globalFilterFn = (row, columnId, filterValue) => {
        const rawValue = row.getValue(columnId);
        if (!rawValue) return false;

        return String(rawValue)
            .toLowerCase()
            .includes(String(filterValue).toLowerCase());
    };

    const table = useReactTable({
        data: filteredData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            columnFilters,
            globalFilter,
        },
        onGlobalFilterChange: setGlobalFilter,
        autoResetPageIndex: false,
    });

    const formatRupiah = (value: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        })
            .format(value)
            .replace(/,00$/, ",-");
    };

    const handleBulkSelling = async (payload: BulkSellingPayload) => {
        setIsUpdating(true);
        try {
            const response = await axios.patch(
                route("backsite.product.sell-all"),
                payload,
            );

            toast({
                title: "Success",
                description: response.data.message,
                duration: 2000,
            });

            await onRefresh(); // Re-fetch the data from server
        } catch (error: any) {
            console.error("Error updating selling status:", error);
            toast({
                title: "Error",
                description:
                    error.response?.data?.message ||
                    "An error occurred while updating the product status.",
                variant: "destructive",
                duration: 2000,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    // Clicking a row toggles it. Controls inside the row, portal content
    // (menus, selects) and text selection keep their own behaviour.
    const handleRowClick = (
        event: React.MouseEvent<HTMLTableRowElement>,
        item: TData,
    ) => {
        const target = event.target as Element;

        if (
            !event.currentTarget.contains(target) ||
            target.closest("button, a, input") ||
            window.getSelection()?.toString()
        ) {
            return;
        }

        onRowClick?.(item);
    };

    const handleReset = async (payload: any = {}): Promise<boolean> => {
        setIsUpdating(true);
        try {
            const response = await axios.post(
                route("backsite.product.reset"),
                payload
            );

            if (response.status === 200) {
                toast({
                    title: "Success",
                    description:
                        response.data.message ||
                        "All product quantities have been reset.",
                    duration: 2500,
                });
            }

            // Refresh or update the UI state after reset
            await onRefresh(); // Assuming this function reloads the product list
            return true;
        } catch (error: any) {
            console.error("Error resetting quantities:", error);

            toast({
                title: "Error",
                description:
                    error.response?.data?.message ||
                    "An error occurred while resetting quantities.",
                variant: "destructive",
                duration: 2000,
            });
            return false;
        } finally {
            setIsUpdating(false);
        }
    };

    const handleActivateNewPeriod = async () => {
        setIsUpdating(true);
        try {
            const response = await axios.patch(
                route("backsite.product.activate-new-period"),
            );

            toast({
                title:
                    response.data.status === "success" ? "Success" : "Error",
                description: response.data.message,
                duration: 2000,
                variant:
                    response.data.status === "success"
                        ? "default"
                        : "destructive",
            });

            await onRefresh();
        } catch (error) {
            console.error("Error activating new period:", error);
            toast({
                title: "Error",
                description:
                    error.response?.data?.message ||
                    "Gagal mengaktifkan periode baru.",
                variant: "destructive",
                duration: 2000,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div>
            <div className="flex justify-center">
                <span className="font-bold text-2xl">Product list</span>
            </div>
            <div className="flex justify-between items-center py-4 gap-2">
                <div className="flex justify-between gap-4">
                    <Input
                        placeholder="Search Product / Supplier / Barcode..."
                        value={globalFilter}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        className="w-72"
                    />

                    <YearFilterButtons
                        data={data}
                        yearFilter={yearFilter}
                        onFilterChange={setYearFilter}
                        getYear={getSupplierYear}
                    />
                </div>
                <div className="flex gap-2">
                    {can("product_create") && (
                        <Link href={route("backsite.product.create")}>
                            <Button>New</Button>
                        </Link>
                    )}
                    <Button
                        onClick={onRefresh}
                        className="px-4 py-2 rounded-md"
                        variant="outline"
                    >
                        {isUpdating ? "Updating..." : "Refresh"}
                    </Button>
                </div>
            </div>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id}>
                                            {header.column.id ===
                                                "is_selling" &&
                                            can("product_sell_all") ? (
                                                <SellingHeader
                                                    year={yearFilter}
                                                    total={filteredData.length}
                                                    selling={
                                                        filteredData.filter(
                                                            (item: any) =>
                                                                isSelling(item),
                                                        ).length
                                                    }
                                                    disabled={isUpdating}
                                                    onConfirm={
                                                        handleBulkSelling
                                                    }
                                                />
                                            ) : header.isPlaceholder ? null : (
                                                flexRender(
                                                    header.column.columnDef
                                                        .header,
                                                    header.getContext(),
                                                )
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && "selected"
                                    }
                                    className={
                                        onRowClick ? "cursor-pointer" : ""
                                    }
                                    onClick={(event) =>
                                        handleRowClick(event, row.original)
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            // A near miss on these controls must not toggle the row.
                                            onClick={
                                                ["actions", "print"].includes(
                                                    cell.column.id,
                                                )
                                                    ? (e) => e.stopPropagation()
                                                    : undefined
                                            }
                                        >
                                            {cell.column.columnDef.header ===
                                                "Selling Price" ||
                                            cell.column.columnDef.header ===
                                                "Cost Price" ||
                                            cell.column.columnDef.header ===
                                                "Return Price"
                                                ? formatRupiah(
                                                      cell.getValue() as number,
                                                  )
                                                : flexRender(
                                                      cell.column.columnDef
                                                          .cell,
                                                      cell.getContext(),
                                                  )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <div className="flex justify-between mt-2 gap-2">
                <div className="flex flex-row gap-2 items-center overflow-x-auto">
                    {can("product_create") && (
                        <Link href={route("backsite.product.bulk.index")}>
                            <Button variant="outline" size="sm">
                                Bulk Input Produk
                            </Button>
                        </Link>
                    )}
                    {can("supplier_create") && (
                        <Link href={route("backsite.supplier.import.index")}>
                            <Button variant="outline" size="sm">
                                Import Menu (Excel)
                            </Button>
                        </Link>
                    )}
                    {can("product_print_barcode") && <BarcodeSellingDialog />}
                    {can("product_reset") && (
                        <ResetWithAlert handleReset={handleReset} />
                    )}
                    {can("product_activate_period") && (
                        <ActivateNewPeriodAlert
                            handleActivateNewPeriod={handleActivateNewPeriod}
                        />
                    )}
                    <Select
                        value={`${table.getState().pagination.pageSize}`}
                        onValueChange={(value) => {
                            table.setPageSize(Number(value));
                        }}
                    >
                        <SelectTrigger className="h-9 w-[70px]">
                            <SelectValue
                                placeholder={
                                    table.getState().pagination.pageSize
                                }
                            />
                        </SelectTrigger>
                        <SelectContent side="top">
                            {[10, 20, 30, 40, 50].map((pageSize) => (
                                <SelectItem
                                    key={pageSize}
                                    value={`${pageSize}`}
                                >
                                    {pageSize}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <PaginationControls table={table} />
            </div>
        </div>
    );
}
