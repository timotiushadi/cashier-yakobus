import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { Link } from "@inertiajs/react";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

// Define the shape of your product data
export type Permission = {
    id: string;
    title: string;
    description: string;
};

export const columns: ColumnDef<Permission>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "title",
        header: "Title",
    },
    {
        accessorKey: "description",
        header: "Description",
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
                        <DropdownMenuLabel>Configure</DropdownMenuLabel>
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
];
