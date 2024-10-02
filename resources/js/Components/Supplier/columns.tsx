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

// Define the shape of your product data
export type Supplier = {
    id: string;
    name: string;
    contact: string;
    address: string;
};

export const columns: ColumnDef<Supplier>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "contact",
        header: "Contact",
    },
    {
        accessorKey: "address",
        header: "Address",
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            const supplier = row.original;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <Link
                            as="button"
                            className="w-full"
                            href={route("backsite.supplier.edit", supplier.id)}
                        >
                            <DropdownMenuItem className="text-orange-500">
                                Edit
                            </DropdownMenuItem>
                        </Link>

                        <DropdownMenuSeparator />

                        <Link
                            as="button"
                            className="w-full"
                            href={route(
                                "backsite.supplier.delete",
                                supplier.id,
                            )}
                            method="delete"
                            onClick={(e) => {
                                if (
                                    !confirm(
                                        "Are you sure you want to delete this supplier?",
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
];
