import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import usePermission from "@/hooks/use-permission";
import { Link } from "@inertiajs/react";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

// Define the shape of your product data
export type Role = {
    id: string;
    title: string;
    permission_count: number;
};

export const columns: ColumnDef<Role>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "title",
        header: "Title",
    },
    {
        accessorKey: "permission",
        header: "Permission",
        cell: ({ row }) => {
            return (
                <div className="flex items-center space-x-2">
                    <span>{row.original.permission_count} Permissions</span>
                </div>
            );
        },
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            const role = row.original;
            const { can } = usePermission();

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
                        {can("role_access") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.management-access.role.edit",
                                    role.id,
                                )}
                            >
                                <DropdownMenuItem className="text-orange-500">
                                    Edit
                                </DropdownMenuItem>
                            </Link>
                        )}

                        {can("role_delete") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.management-access.role.destroy",
                                    role.id,
                                )}
                                method="delete"
                                onClick={(e) => {
                                    if (
                                        !confirm(
                                            "Are you sure you want to delete this role?",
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
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
