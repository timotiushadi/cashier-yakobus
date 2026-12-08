import {
    ColumnDef,
    ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    useReactTable,
} from "@tanstack/react-table";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";

import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import usePermission from "@/hooks/use-permission";
import { Link } from "@inertiajs/react";
import React, { useState } from "react";
import YearFilterButtons from "../Product/YearFilterButton";
import PaginationControls from "../ui/PaginationControls";
import BarcodeAlertDialog from "./BarcodeAlertDialog";

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    onRefresh: () => void;
}

export function DataTable<TData, TValue>({
    columns,
    data,
    onRefresh,
}: DataTableProps<TData, TValue>) {
    const { can } = usePermission();
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [isUpdating, setIsUpdating] = useState(false);
    const [yearFilter, setYearFilter] = useState<number | null>(null);
    const [globalFilter, setGlobalFilter] = useState("");

    const filteredData = React.useMemo(() => {
        if (!yearFilter) return data;

        return data.filter((item: any) => {
            const year = Number(item.year);
            return year === yearFilter;
        });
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
        globalFilterFn,
        state: {
            columnFilters,
            globalFilter,
        },
        onGlobalFilterChange: setGlobalFilter,
        autoResetPageIndex: false,
    });

    return (
        <div>
            <div className="flex justify-center">
                <span className="font-bold text-2xl">Supplier list</span>
            </div>
            <div className="flex justify-between py-4 gap-2">
                <div className="flex justify-between gap-4">
                    <Input
                        placeholder="Search Supplier..."
                        value={globalFilter}
                        onChange={(event) =>
                            setGlobalFilter(event.target.value)
                        }
                        className="w-64"
                    />
                    <YearFilterButtons
                        data={data}
                        yearFilter={yearFilter}
                        onFilterChange={setYearFilter}
                        getYear={(item: any) => Number(item.year)}
                    />
                </div>
                <div className="flex gap-2">
                    {/* Create new button */}
                    {can("supplier_create") && (
                        <Link
                            href={route("backsite.supplier.create")}
                            className=""
                        >
                            <Button>New</Button>
                        </Link>
                    )}
                    {can("supplier_create") && (
                        <Link href={route("backsite.supplier.bulk.index")}>
                            <Button variant="outline">
                                Bulk Input Vendor
                            </Button>
                        </Link>
                    )}
                    {can("supplier_create") && (
                        <Link href={route("backsite.supplier.import.index")}>
                            <Button variant="outline">
                                Import Menu (Excel)
                            </Button>
                        </Link>
                    )}
                    <Button
                        onClick={onRefresh}
                        variant="outline"
                        className="px-4 py-2 rounded-md"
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
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                      header.column.columnDef
                                                          .header,
                                                      header.getContext(),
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
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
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
            <div className="flex justify-between py-4">
                {can("product_print_barcode") ? <BarcodeAlertDialog /> : <div />}
                <PaginationControls table={table} />
            </div>
        </div>
    );
}
