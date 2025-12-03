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
import { Link } from "@inertiajs/react";
import React, { useState } from "react";
import { ButtonGroup } from "../ui/button-group";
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
    const [columnFilters, setColumnFilters] =
        React.useState<ColumnFiltersState>([]);
    const [isUpdating, setIsUpdating] = useState(false);

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            columnFilters,
        },
        filterFns: {
            yearEquals: (row, columnId, filterValue) => {
                return row.getValue(columnId) === filterValue;
            },
        },
    });

    return (
        <div>
            <div className="flex justify-center">
                <span className="font-bold text-2xl">Supplier list</span>
            </div>
            <div className="flex justify-between py-4 gap-2">
                <div className="flex justify-between gap-4">
                    <Input
                        placeholder="Search Name of Supplier..."
                        value={
                            (table
                                .getColumn("name")
                                ?.getFilterValue() as string) ?? ""
                        }
                        onChange={(event) =>
                            table
                                .getColumn("name")
                                ?.setFilterValue(event.target.value)
                        }
                        className="w-64"
                    />
                    <ButtonGroup>
                        <Button
                            variant={
                                !table.getColumn("year")?.getFilterValue()
                                    ? "default"
                                    : "outline"
                            }
                            onClick={() =>
                                table
                                    .getColumn("year")
                                    ?.setFilterValue(undefined)
                            }
                        >
                            All
                        </Button>
                        <Button
                            variant={
                                table.getColumn("year")?.getFilterValue() ===
                                2025
                                    ? "default"
                                    : "outline"
                            }
                            onClick={() =>
                                table.getColumn("year")?.setFilterValue(2025)
                            }
                        >
                            2025
                        </Button>
                        <Button
                            variant={
                                table.getColumn("year")?.getFilterValue() ===
                                2026
                                    ? "default"
                                    : "outline"
                            }
                            onClick={() =>
                                table.getColumn("year")?.setFilterValue(2026)
                            }
                        >
                            2026
                        </Button>
                    </ButtonGroup>
                </div>
                <div className="flex gap-2">
                    {/* Create new button */}
                    <Link href={route("backsite.supplier.create")} className="">
                        <Button>New</Button>
                    </Link>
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
                <BarcodeAlertDialog />
                <PaginationControls table={table} />
            </div>
        </div>
    );
}
