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
import { Link } from "@inertiajs/react";
import axios from "axios";
import React from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    onRefresh: () => void;
    auth: {
        user: {
            id: number;
            name: string;
            // Add any other user properties you need
        };
        can: {
            [permission: string]: boolean;
        };
    };
}

export function DataTable<TData, TValue>({
    columns,
    data,
    onRefresh,
    auth,
}: DataTableProps<TData, TValue>) {
    const [columnFilters, setColumnFilters] =
        React.useState<ColumnFiltersState>([]);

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
        try {
            // Make a request to the backend to mark all products as selling
            await axios
                .patch(route("backsite.product.sell-all"))
                .then(function (response) {
                    console.log(response);
                    if (response.data.status === "selling_true") {
                        toast({
                            title: "Success",
                            description:
                                "All products have been marked as selling.",
                            duration: 1000,
                        });
                        setTimeout(() => {
                            onRefresh();
                        }, 300);
                    } else if (response.data.status === "selling_false") {
                        toast({
                            title: "Success",
                            description:
                                "All products have been marked as not selling.",
                            duration: 1000,
                        });
                        setTimeout(() => {
                            onRefresh();
                        }, 300);
                    } else {
                        toast({
                            title: "Success",
                            description: response.data,
                            duration: 1000,
                            variant: "destructive",
                        });
                    }
                });
        } catch (error) {
            console.error(
                "Error updating all products to 'is_selling':",
                error,
            );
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
                    {/* check if has permission */}
                    {auth.can["product_create"] && (
                        <>
                            {/* Create new button */}
                            <Link
                                href={route("backsite.product.create")}
                                className=""
                            >
                                <Button>New Product</Button>
                            </Link>
                        </>
                    )}
                    <Button
                        onClick={onRefresh}
                        className="px-4 py-2 rounded-md"
                        variant="outline"
                    >
                        Refresh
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
                    <Button onClick={handleSellAll} variant="outline" size="sm">
                        Sell All
                    </Button>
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
