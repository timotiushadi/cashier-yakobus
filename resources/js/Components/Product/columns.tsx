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
import { Link, useForm } from "@inertiajs/react";
import { ColumnDef } from "@tanstack/react-table";
import axios from "axios";
import { MoreHorizontal } from "lucide-react";
import React from "react";
import InputError from "../InputError";
import TextInput from "../TextInput";
import { Checkbox } from "../ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";

// Define the shape of your product data
export type Product = {
    id: string;
    name: string;
    category: string;
    selling_price: number;
    next_selling_price: number | null;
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
    is_selling: string | number;
    is_carry_over?: boolean;
};

export const columns = (
    setData: React.Dispatch<React.SetStateAction<Product[]>>,
    can: (permission: string) => boolean,
): ColumnDef<Product>[] => [
    {
        accessorKey: "is_selling",
        header: "Selling?",
        cell: ({ row }) => {
            const product = row.original;
            // console.log(product);
            if (product.is_selling === "1" || product.is_selling === 1) {
                return (
                    <Checkbox
                        id="is_selling"
                        checked
                        disabled={!can("product_update")}
                        onCheckedChange={async (checked) => {
                            const isSellingValue = checked ? "1" : "0";
                            try {
                                const response = await axios.patch(
                                    route(
                                        "backsite.product.updateIsSelling",
                                        product.id,
                                    ),
                                    {
                                        is_selling: isSellingValue,
                                    },
                                );

                                if (response.status === 200) {
                                    toast({
                                        title: "Success",
                                        description:
                                            "Product updated successfully.",
                                        duration: 1500,
                                    });
                                    // Update local data state directly
                                    setData((prevData) =>
                                        prevData.map((item) =>
                                            item.id === product.id
                                                ? {
                                                      ...item,
                                                      is_selling:
                                                          isSellingValue, // Update with new numeric value
                                                  }
                                                : item,
                                        ),
                                    );
                                } else {
                                    toast({
                                        title: "Error",
                                        description:
                                            "Failed to update product.",
                                        duration: 1500,
                                        variant: "destructive",
                                    });
                                }
                            } catch (error) {
                                console.error(
                                    "Error updating is_selling:",
                                    error,
                                );
                                toast({
                                    title: "Error",
                                    description:
                                        "An error occurred while updating the product status.",
                                    variant: "destructive",
                                    duration: 1500,
                                });
                            }
                        }}
                    />
                );
            } else {
                return (
                    <Checkbox
                        id="is_selling"
                        checked={false}
                        disabled={!can("product_update")}
                        onCheckedChange={async (checked) => {
                            const isSellingValue = checked ? "1" : "0";
                            try {
                                const response = await axios.patch(
                                    route(
                                        "backsite.product.updateIsSelling",
                                        product.id,
                                    ),
                                    {
                                        is_selling: isSellingValue,
                                    },
                                );

                                if (response.status === 200) {
                                    toast({
                                        title: "Success",
                                        description:
                                            "Product updated successfully.",
                                        duration: 1500,
                                    });
                                    // Update local data state directly
                                    setData((prevData) =>
                                        prevData.map((item) =>
                                            item.id === product.id
                                                ? {
                                                      ...item,
                                                      is_selling:
                                                          isSellingValue, // Update with new numeric value
                                                  }
                                                : item,
                                        ),
                                    );
                                } else {
                                    toast({
                                        title: "Error",
                                        description:
                                            "Failed to update product.",
                                        duration: 1500,
                                        variant: "destructive",
                                    });
                                }
                            } catch (error) {
                                console.error(
                                    "Error updating is_selling:",
                                    error,
                                );
                                toast({
                                    title: "Error",
                                    description:
                                        "An error occurred while updating the product status.",
                                    variant: "destructive",
                                    duration: 1500,
                                });
                            }
                        }}
                    />
                );
            }
        },
    },
    {
        accessorKey: "supplier.no",
        header: () => (
            <div className="w-8">
                <span>No Vendor</span>
            </div>
        ),
    },
    {
        accessorKey: "supplier.name",
        header: "Supplier",
        filterFn: "includesString",
        cell: ({ row }) => {
            const supplier = row.original.supplier;

            return <p className="truncate max-w-28">{supplier.name}</p>;
        },
    },
    {
        accessorKey: "name",
        header: "Name",
        filterFn: "includesString",
        cell: ({ row }) => {
            return (
                <div className="flex items-center gap-1.5">
                    <p className="truncate max-w-32">{row.original.name}</p>

                    {/*
                     * Carry-over products (issue #85) are the exception to the
                     * weekly reset, so they are flagged in the list rather than
                     * only inside the edit form.
                     */}
                    {row.original.is_carry_over ? (
                        <span
                            title="Stok mengendap — tidak direset tiap minggu"
                            className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800"
                        >
                            MENGENDAP
                        </span>
                    ) : null}
                </div>
            );
        },
    },
    {
        accessorKey: "barcode",
        header: "Barcode",
        filterFn: "includesString",
    },
    {
        accessorKey: "barcode_quota",
        header: "QR Quota",
    },
    {
        accessorKey: "selling_price",
        header: "Selling Price",
        cell: ({ row }) => {
            return (
                <p className="text-green-500 font-medium">
                    {row.original.selling_price}
                </p>
            );
        },
    },
    {
        accessorKey: "next_selling_price",
        header: "Next Period Price",
        cell: ({ row }) => {
            const nextSellingPrice = row.original.next_selling_price;

            if (nextSellingPrice === null || nextSellingPrice === undefined) {
                return <p className="text-muted-foreground">-</p>;
            }

            const formatted = new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
            })
                .format(Number(nextSellingPrice))
                .replace(/,00$/, ",-");

            return (
                <p className="text-orange-500 font-medium">{formatted}</p>
            );
        },
    },
    {
        accessorKey: "stock_quantity",
        header: () => <div className="w-8">Stock</div>,
        cell: ({ row }) => {
            const stockQuantity = row.original.stock_quantity;

            // Define styles for different stock quantity levels
            const getStockClass = () => {
                if (stockQuantity === 0) {
                    return "border border-red-300 px-2 py-1 rounded-lg text-red-500 font-bold";
                } else if (stockQuantity < 5) {
                    return "border border-orange-300 px-2 py-1 rounded-lg text-orange-500 font-semibold";
                } else {
                    return "border border-green-300 px-2 py-1 rounded-lg text-green-500 font-medium";
                }
            };

            return <span className={getStockClass()}>{stockQuantity}</span>;
        },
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
                        {can("product_print_barcode") && (
                            <>
                                <DropdownMenuLabel>Print</DropdownMenuLabel>
                                <a
                                    className="w-full"
                                    href={route(
                                        "backsite.product.print.barcode.fixed",
                                        product.id,
                                    )}
                                    target="_blank"
                                >
                                    <DropdownMenuItem>
                                        Barcode
                                    </DropdownMenuItem>
                                </a>
                                <a
                                    className="w-full"
                                    href={route(
                                        "backsite.product.print.barcode.fixed",
                                        {
                                            id: product.id,
                                            for_next_period: 1,
                                        },
                                    )}
                                    target="_blank"
                                >
                                    <DropdownMenuItem>
                                        Barcode (Harga Periode Depan)
                                    </DropdownMenuItem>
                                </a>
                                <a
                                    className="w-full"
                                    href={route(
                                        "backsite.product.print.barcode.fixed",
                                        {
                                            id: product.id,
                                            format: "QRCODE",
                                            layout: "qr_square",
                                        },
                                    )}
                                    target="_blank"
                                >
                                    <DropdownMenuItem>
                                        QR Kotak
                                    </DropdownMenuItem>
                                </a>
                                <a
                                    className="w-full"
                                    href={route(
                                        "backsite.product.print.barcode.fixed",
                                        {
                                            id: product.id,
                                            for_next_period: 1,
                                            format: "QRCODE",
                                            layout: "qr_square",
                                        },
                                    )}
                                    target="_blank"
                                >
                                    <DropdownMenuItem>
                                        QR Kotak (Harga Periode Depan)
                                    </DropdownMenuItem>
                                </a>
                                <DropdownMenuSeparator />
                            </>
                        )}

                        {can("product_update") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.product.edit",
                                    product.id,
                                )}
                            >
                                <DropdownMenuItem className="text-orange-500">
                                    Edit
                                </DropdownMenuItem>
                            </Link>
                        )}

                        {can("product_delete") && (
                            <Link
                                as="button"
                                className="w-full"
                                href={route(
                                    "backsite.product.delete",
                                    product.id,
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
    {
        id: "print",
        header: "Barcode Print Qty",
        cell: ({ row }) => {
            const product = row.original;
            const { data, setData, get, errors } = useForm({
                count: "1",
                // Defaults to QRCODE (issue #45) - 'C128' is offered as a
                // linear 1D fallback for older scanners/printers that can't
                // read 2D codes.
                format: "QRCODE",
            });

            if (!can("product_print_barcode")) {
                return null;
            }

            const submit = (e) => {
                e.preventDefault();

                // Prepare cleaned data
                const formData = {
                    count: data.count,
                    format: data.format,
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
                <form onSubmit={submit} className="flex items-center gap-1">
                    <TextInput
                        id="count"
                        className="block w-12"
                        onChange={(e) => setData("count", e.target.value)}
                        required
                        autoComplete="count"
                    />
                    <Select
                        value={data.format}
                        onValueChange={(value) => setData("format", value)}
                    >
                        <SelectTrigger className="w-24 h-9">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="QRCODE">QR Code</SelectItem>
                            <SelectItem value="C128">Code128</SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError className="mt-2" message={errors.count} />
                </form>
            );
        },
    },
];
