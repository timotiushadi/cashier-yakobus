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
import axios from "axios";
import React, { useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";
import ResetWithAlert from "./Reset/ResetWithAlert";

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

    const handleSellAll = async () => {
        setIsUpdating(true);
        try {
            const response = await axios.patch(
                route("backsite.product.sell-all"),
            );

            console.log(response);

            if (response.data.status === "selling_true") {
                toast({
                    title: "Success",
                    description: response.data.message,
                    duration: 1000,
                });
            } else if (response.data.status === "selling_false") {
                toast({
                    title: "Success",
                    description: response.data.message,
                    duration: 1000,
                });
            } else {
                toast({
                    title: "Error",
                    description: response.data.message,
                    duration: 1000,
                    variant: "destructive",
                });
            }

            await onRefresh(); // Re-fetch the data from server
        } catch (error) {
            console.error(
                "Error updating all products to 'is_selling':",
                error,
            );
            toast({
                title: "Error",
                description:
                    "An error occurred while updating the product status.",
                variant: "destructive",
                duration: 1000,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleSync = async () => {
        setIsUpdating(true);
        try {
            const response = await axios.patch(route("backsite.product.sync"));
            console.log(response);
            await onRefresh(); // Re-fetch the data from server
        } catch (error) {
            console.error("Error updating all products barcode_quota :", error);
            toast({
                title: "Error",
                description:
                    "An error occurred while updating the product status.",
                variant: "destructive",
                duration: 1000,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleSeed = async () => {
        setIsUpdating(true);
        try {
            const response = await axios.get(route("backsite.product.seed"));
            console.log(response);
            await onRefresh(); // Re-fetch the data from server
        } catch (error) {
            console.error("Error updating all products barcode_quota :", error);
            toast({
                title: "Error",
                description:
                    "An error occurred while updating the product status.",
                variant: "destructive",
                duration: 1000,
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleReset = async () => {
        setIsUpdating(true);
        try {
            const response = await axios.post(route("backsite.product.reset"));

            console.log(response);

            if (response.status === 200) {
                toast({
                    title: "Success",
                    description:
                        response.data.message ||
                        "All product quantities have been reset.",
                    duration: 2000,
                });
            }

            // Refresh or update the UI state after reset
            onRefresh(); // Assuming this function reloads the product list
        } catch (error) {
            console.error("Error resetting quantities:", error);

            toast({
                title: "Error",
                description:
                    error.response?.data?.message ||
                    "An error occurred while resetting quantities.",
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
            <div className="flex justify-between items-center py-4">
                <Input
                    placeholder="Search Name of Product..."
                    value={
                        (table.getColumn("name")?.getFilterValue() as string) ??
                        ""
                    }
                    onChange={(event) =>
                        table
                            .getColumn("name")
                            ?.setFilterValue(event.target.value)
                    }
                    className="max-w-sm"
                />
                <div className="flex gap-2">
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
            <div className="flex justify-between py-4">
                <div className="flex flex-row gap-4">
                    <Button
                        onClick={handleSellAll}
                        disabled={isUpdating}
                        variant="outline"
                        size="sm"
                    >
                        {isUpdating ? "Updating..." : "Sell All"}
                    </Button>
                    <Button
                        onClick={handleSync}
                        disabled={isUpdating}
                        variant="outline"
                        size="sm"
                        className="bg-green-300 hover:bg-green-500 text-white hover:text-white"
                    >
                        {isUpdating ? "Updating..." : "Sync"}
                    </Button>
                    <Button
                        onClick={handleSeed}
                        disabled={isUpdating}
                        variant="outline"
                        size="sm"
                        className="bg-red-300 hover:bg-green-500 text-white hover:text-white"
                    >
                        {isUpdating ? "Seeding..." : "Seed New Updated Csv"}
                    </Button>
                    <ResetWithAlert handleReset={handleReset} />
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
                <div className="space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
