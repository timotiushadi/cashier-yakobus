import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import usePermission from "@/hooks/use-permission";
import { Link } from "@inertiajs/react";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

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
                        {can("session_edit") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.session.edit",
                                    session.id,
                                )}
                            >
                                <DropdownMenuItem className="text-orange-500">
                                    Edit
                                </DropdownMenuItem>
                            </Link>
                        )}

                        {can("session_delete") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.session.delete",
                                    session.id,
                                )}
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
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
