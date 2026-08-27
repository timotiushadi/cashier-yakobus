import { Button } from "@/Components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import usePermission from "@/hooks/use-permission";
import { Link } from "@inertiajs/react";
import { ColumnDef } from "@tanstack/react-table";
import axios from "axios";
import { MoreHorizontal } from "lucide-react";

// Define the shape of your product data
export type InSupplierProduct = {
    id: string;
    supply_date: string;
    supply_quantity: number;
    base_price: number;
    total_amount: number;
    supplier_id: number;
    product_id: number;
    supplier: {
        id: number;
        name: string;
    };
    product: {
        id: number;
        name: string;
    };
};

const formatRupiah = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    })
        .format(value)
        .replace(/,00$/, ",-");
};

export const columns: ColumnDef<InSupplierProduct>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        id: "supplier",
        accessorKey: "supplier.name",
        header: "Supplier",
        cell: ({ row }) => {
            const supplier = row.original.supplier;
            return supplier.name;
        },
    },
    {
        accessorKey: "supply_date",
        header: "Date",
    },
    {
        accessorKey: "product.name",
        header: "Product",
    },
    {
        accessorKey: "supply_quantity",
        header: "Quantity",
    },
    {
        accessorKey: "total_amount",
        header: "Total",
        cell: ({ row }) => {
            const { total_amount } = row.original;
            return formatRupiah(total_amount);
        },
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
            const transaction = row.original;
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
                        <DropdownMenuLabel>Print</DropdownMenuLabel>
                        <Link
                            as="button"
                            className="w-full"
                            href={route(
                                "backsite.transaction.selling.product.print",
                                transaction.id,
                            )}
                        >
                            <DropdownMenuItem>Receipt Note</DropdownMenuItem>
                        </Link>
                        {can("supply_delete") && (
                        <>
                        <DropdownMenuSeparator />
                        <button
                            className="w-full"
                            onClick={async (e) => {
                                if (
                                    !confirm(
                                        "Are you sure you want to revert this transaction?",
                                    )
                                ) {
                                    e.preventDefault();
                                    return;
                                }

                                try {
                                    // Perform the POST request
                                    const response = await axios.post(
                                        route(
                                            "backsite.transaction.in.revert",
                                            transaction.id,
                                        ),
                                    );

                                    console.log(response);

                                    if (response.status === 200) {
                                        toast({
                                            title: "Success",
                                            description: response.data.message,
                                            duration: 5000,
                                        });
                                    }
                                } catch (error) {
                                    console.error(
                                        "Error reverting transaction:",
                                        error,
                                    );
                                    toast({
                                        title: "Error",
                                        description: error.message,
                                        variant: "destructive",
                                        duration: 5000,
                                    });
                                }
                            }}
                        >
                            <DropdownMenuItem className="text-orange-500">
                                Revert
                            </DropdownMenuItem>
                        </button>
                        <DropdownMenuSeparator />
                        <Link
                            href={route(
                                "backsite.transaction.in.delete",
                                transaction.id,
                            )}
                            method="delete"
                            className="w-full"
                            as="button"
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
                        </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
