"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { Link, useForm } from "@inertiajs/react";
import TextInput from "../TextInput";
import InputError from "../InputError";

// Define the shape of your product data
export type Product = {
    id: string;
    name: string;
    category: string;
    description: string;
    selling_price: number;
    stock_quantity: number;
    return_price: number;
    product_category: {
        id: number;
        name: string;
    };
    supplier: {
        id: number;
        name: string;
    };
};

export const columns: ColumnDef<Product>[] = [
    {
        accessorKey: "supplier_id",
        header: "Supplier",
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "product_category.name",
        header: "Category",
    },
    {
        accessorKey: "description",
        header: "Description",
    },
    {
        accessorKey: "selling_price",
        header: "Selling Price",
    },
    {
        accessorKey: "stock_quantity",
        header: "Stock Quantity",
    },
    {
        accessorKey: "return_price",
        header: "Return Price",
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            const product = row.original;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Print</DropdownMenuLabel>
                        <Link as="button" className="w-full" href="#">
                            <DropdownMenuItem>PDF</DropdownMenuItem>
                        </Link>
                        <DropdownMenuSeparator />

                        <Link
                            as="button"
                            className="w-full"
                            href={route("backsite.product.edit", product.id)}
                        >
                            <DropdownMenuItem className="text-orange-500">
                                Edit
                            </DropdownMenuItem>
                        </Link>

                        <Link
                            as="button"
                            className="w-full"
                            href={route("backsite.product.delete", product.id)}
                            method="delete"
                            onClick={(e) => {
                                if (
                                    !confirm(
                                        "Are you sure you want to delete this product?",
                                    )
                                ) {
                                    e.preventDefault();
                                }
                            }}
                        >
                            <DropdownMenuItem className="text-red-500">
                                Delete
                            </DropdownMenuItem>
                        </Link>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
    {
        id: "print",
        header: "Multiple Print",
        cell: ({ row }) => {
            const product = row.original;
            const { data, setData, get, errors } = useForm({
                count: "1",
            });

            const submit = (e) => {
                e.preventDefault();

                // Prepare cleaned data
                const formData = {
                    count: data.count,
                };

                get(route("backsite.product.print.barcode.multi", product.id), {
                    data: formData,
                    preserveScroll: true,
                    onProgress: () => {
                        console.log(formData);
                    },
                    onError: (errors) => {
                        console.error(errors);
                        console.log(formData);
                    },
                });
            };

            return (
                <form onSubmit={submit}>
                    <TextInput
                        id="count"
                        className="ml-2 block w-12"
                        onChange={(e) => setData("count", e.target.value)}
                        required
                        isFocused
                        autoComplete="count"
                    />
                    <InputError className="mt-2" message={errors.count} />
                </form>
            );
        },
    },
];
