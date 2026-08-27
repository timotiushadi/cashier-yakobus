import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import usePermission from "@/hooks/use-permission";
import { Link } from "@inertiajs/react";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

// Define the shape of your product data
export type Supplier = {
    id: string;
    year: number;
    name: string;
    contact: string;
    address: string;
    charity_rate: number;
    bca_account_number: string;
    bca_account_name: string;
};

export const columns: ColumnDef<Supplier>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "no",
        header: "No",
    },
    {
        accessorKey: "year",
        header: "Year",
        filterFn: (row, columnId, filterValue) => {
            return row.getValue(columnId) === filterValue;
        },
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "contact",
        header: "Contact",
        cell: ({ row }) => {
            const supplier = row.original;

            return (
                <div className="w-24" title={supplier.contact}>
                    {supplier.contact}
                </div>
            );
        },
    },
    {
        accessorKey: "address",
        header: "Address",
        cell: ({ row }) => {
            const supplier = row.original;

            return (
                <div className="w-36" title={supplier.address}>
                    {supplier.address}
                </div>
            );
        },
    },
    {
        accessorKey: "charity_rate",
        header: "Rate",
        cell: ({ row }) => {
            const supplier = row.original;

            return (
                <div className="flex items-center">
                    <span>{supplier.charity_rate}%</span>
                </div>
            );
        },
    },
    {
        accessorKey: "bca_account_number",
        header: "BCA Account Number",
    },
    {
        accessorKey: "bca_account_name",
        header: "BCA Account Name",
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            const supplier = row.original;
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
                        {can("product_print_barcode") && (
                            <>
                                <a
                                    href={route(
                                        "backsite.supplier.print.product.related",
                                        supplier.id,
                                    )}
                                    target="_blank"
                                >
                                    <DropdownMenuItem>
                                        Barcode
                                    </DropdownMenuItem>
                                </a>
                                <a
                                    href={route(
                                        "backsite.supplier.print.product.related",
                                        {
                                            id: supplier.id,
                                            for_next_period: 1,
                                        },
                                    )}
                                    target="_blank"
                                >
                                    <DropdownMenuItem>
                                        Barcode (Harga Periode Depan)
                                    </DropdownMenuItem>
                                </a>
                            </>
                        )}

                        {can("supplier_edit") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.supplier.edit",
                                    supplier.id,
                                )}
                            >
                                <DropdownMenuItem className="text-orange-500">
                                    Edit
                                </DropdownMenuItem>
                            </Link>
                        )}

                        {can("supplier_delete") && (
                            <>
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
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
