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
import { ArrowUpDown, MoreHorizontal } from "lucide-react";

// Define the shape of your product data
export type ProductSellingTransaction = {
    id: string;
    session_id: number;
    created_by: number;
    created_at: number;
    updated_at: string;
    user: {
        id: number;
        name: string;
    };
    selling_session: {
        id: number;
        name: string;
    };
    selling_payment: {
        selling_transaction_id: number;
        amount: number;
        amount_received: number;
        payment_method: string;
        refund: number;
    };
    product_selling_transaction: {
        id: number;
        product_id: number;
        quantity: number;
        product: {
            id: number;
            name: string;
            supplier: {
                id: number;
                no: string;
                year: string;
            };
        };
    }[];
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

const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
};

export const columns: ColumnDef<ProductSellingTransaction>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "user.name",
        header: "Operator",
    },
    {
        accessorKey: "selling_session.name",
        header: "Sesi",
    },
    {
        accessorKey: "selling_payment.payment_method",
        header: "Pembayaran",
    },
    {
        accessorKey: "selling_payment.amount",
        header: "Nominal",
        cell: ({ row }) => {
            const { amount } = row.original.selling_payment;
            return formatRupiah(amount);
        },
    },
    {
        accessorKey: "product_selling_transaction",
        header: "Produk",
        cell: ({ row }) => {
            const transactions = row.original.product_selling_transaction;

            if (!transactions?.length) return "No Products";

            return (
                <>
                    {transactions.map((item: any) => {
                        const product = item.product;
                        const supplier = product?.supplier;

                        return (
                            <div key={item.id}>
                                [{supplier?.no}] {product?.name}, Qty:{" "}
                                {item.quantity}
                            </div>
                        );
                    })}
                </>
            );
        },
    },
    {
        accessorKey: "created_at",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Created At
                    <ArrowUpDown className="h-3" />
                </Button>
            );
        },
        cell: ({ row }) => {
            const { created_at } = row.original;
            return formatDate(created_at);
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
                        {can("sell_print_invoice") && (
                            <>
                                <DropdownMenuLabel>Print</DropdownMenuLabel>
                                <Link
                                    as="button"
                                    className="w-full"
                                    href={route(
                                        "backsite.transaction.selling.product.print",
                                        transaction.id,
                                    )}
                                >
                                    <DropdownMenuItem>
                                        Invoice
                                    </DropdownMenuItem>
                                </Link>
                                <DropdownMenuSeparator />
                            </>
                        )}
                        {can("sell_delete") && (
                        <>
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
                                            "backsite.transaction.selling.revert",
                                            transaction.id,
                                        ),
                                    );

                                    console.log(response);

                                    if (response.status === 200) {
                                        toast({
                                            title: "Success",
                                            description:
                                                "Transaction reverted successfully.",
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
                                        description:
                                            "An error occurred while reverting the transaction.",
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
                                "backsite.transaction.selling.delete",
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
