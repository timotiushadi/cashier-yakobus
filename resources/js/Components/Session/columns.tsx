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

// Define the shape of your session data
export type Session = {
    id: string;
    name: string;
};

export const columns: ColumnDef<Session>[] = [
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            const session = row.original;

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
                            href={route("backsite.session.edit", session.id)}
                        >
                            <DropdownMenuItem className="text-orange-500">
                                Edit
                            </DropdownMenuItem>
                        </Link>

                        <Link
                            as="button"
                            className="w-full"
                            href={route("backsite.session.delete", session.id)}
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
];
