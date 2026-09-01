import {
    ColumnDef,
    ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
    SortingState,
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
import { RefreshCcw } from "lucide-react";
import React from "react";
import ExportAlertDialog from "./ExportAlertDialog";

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    onRefresh: () => void;
    // Server-side pagination (issue #60) - `data` is already just the
    // current page's rows from the backend paginator.
    page: number;
    lastPage: number;
    onPageChange: (page: number) => void;
}

export function DataTable<TData, TValue>({
    columns,
    data,
    onRefresh,
    page,
    lastPage,
    onPageChange,
}: DataTableProps<TData, TValue>) {
    const { can } = usePermission();
    const [columnFilters, setColumnFilters] =
        React.useState<ColumnFiltersState>([]);
    const [sorting, setSorting] = React.useState<SortingState>([]);

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        state: {
            columnFilters,
            sorting,
        },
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

    return (
        <div>
            <div className="flex justify-center">
                <span className="font-bold text-2xl">
                    Sell Transaction list
                </span>
            </div>
            {/* Search */}
            <div className="flex items-center justify-between py-4">
                <Input
                    placeholder="Search product name in transaction..."
                    value={
                        (table 
                            .getColumn("product_selling_transaction")
                            ?.getFilterValue() as string) ?? ""
                    }
                    onChange={(event) =>
                        table
                            .getColumn("product_selling_transaction")
                            ?.setFilterValue(event.target.value)
                    }
                    className="max-w-sm"
                />
                <div className="flex justify-between space-x-4">
                    {can("sell_create") && (
                        <Link
                            href={route("frontsite.start.index")}
                            className=""
                        >
                            <Button>New</Button>
                        </Link>
                    )}
                    {can("sell_print_invoice") && <ExportAlertDialog />}
                    <Button onClick={onRefresh} className="bg-green-400 gap-2">
                        Refresh <RefreshCcw />
                    </Button>
                </div>
            </div>

            {/* Table */}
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
                                            {cell.column.columnDef.header ===
                                                "Selling Price" ||
                                            cell.column.columnDef.header ===
                                                "Cost Price"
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
            <div className="flex items-center justify-end space-x-2 py-4">
                <span className="text-sm text-muted-foreground mr-2">
                    Page {page} of {lastPage}
                </span>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page - 1)}
                    disabled={page <= 1}
                >
                    Previous
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= lastPage}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}
