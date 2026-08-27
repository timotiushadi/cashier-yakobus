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
export type User = {
    id: string;
    name: string;
    email: string;
    role: Array<{
        id: number;
        title: string;
    }>;
};

export const columns: ColumnDef<User>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "email",
        header: "Email",
    },
    ,
    {
        accessorKey: "role.title",
        header: "Role",
        cell: ({ row }) => {
            const roles = row.original.role;
            return roles.length > 0 ? roles[0].title : "No Role";
        },
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            const user = row.original;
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
                        {can("user_edit") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.management-access.user.edit",
                                    user.id,
                                )}
                            >
                                <DropdownMenuItem className="text-orange-500">
                                    Edit
                                </DropdownMenuItem>
                            </Link>
                        )}

                        {can("user_delete") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.management-access.user.destroy",
                                    user.id,
                                )}
                                method="delete"
                                onClick={(e) => {
                                    if (
                                        !confirm(
                                            "Are you sure you want to delete this user?",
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
