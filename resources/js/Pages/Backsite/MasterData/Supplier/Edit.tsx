import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import AddProductForm from "@/Components/Supplier/AddProductForm";
import TextInput from "@/Components/TextInput";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/Components/ui/accordion";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Checkbox } from "@/Components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { Separator } from "@/Components/ui/separator";
import { toast } from "@/hooks/use-toast";
import usePermission from "@/hooks/use-permission";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import axios from "axios";
import { useEffect } from "react";

export default function ProductEdit({ auth, supplier, categories }) {
    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            id: supplier.id,
            name: supplier.name,
            contact: supplier.contact,
            address: supplier.address,
            charity_rate: supplier.charity_rate,
            bca_account_number: supplier.bca_account_number,
            bca_account_name: supplier.bca_account_name,
            year: supplier.year,
            no: supplier.no,
            is_active: supplier.is_active,
            products: supplier.product.map((product) => ({
                id: product.id,
                name: product.name,
                category_id: product.category_id,
                selling_price: product.selling_price,
                next_selling_price: product.next_selling_price,
                stock_quantity: product.stock_quantity,
                barcode_quota: product.barcode_quota,
                initial_quantity: product.initial_quantity,
                barcode: product.barcode,
                return_price: product.return_price,
                is_selling: product.is_selling,
            })),
        });

    const { can } = usePermission();

    // useForm keeps its initial state, so append menus added on this page.
    // Existing rows stay untouched to preserve unsaved edits.
    useEffect(() => {
        setData((prev) => {
            const known = new Set(prev.products.map((p) => p.id));
            const added = supplier.product.filter((p) => !known.has(p.id));
            return added.length
                ? { ...prev, products: [...prev.products, ...added] }
                : prev;
        });
    }, [supplier.product]);

    const nextSupplierId = supplier.id + 1;
    const prevSupplierId = supplier.id - 1;

    // Rupiah formatting for the "next period price" marker — same convention
    // as the (currently unused) column in Components/Product/columns.tsx.
    const formatRupiah = (value) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        })
            .format(Number(value))
            .replace(/,00$/, ",-");

    const submitEditSupplier = (e) => {
        e.preventDefault();

        const formData = {
            id: data.id,
            name: data.name,
            contact: data.contact,
            address: data.address,
            charity_rate: data.charity_rate,
            year: data.year,
            no: data.no,
            bca_account_number: data.bca_account_number,
            bca_account_name: data.bca_account_name,
            is_active: data.is_active,
        };

        patch(route("backsite.supplier.update", supplier.id), {
            data: formData,
            preserveScroll: true,
            onError: (errors) => {
                toast({
                    title: "Error",
                    description: errors.message || "An error occurred",
                    duration: 1500,
                    variant: "destructive",
                });
            },
            onSuccess: () => {
                toast({
                    title: "Success",
                    description: "Supplier has been updated",
                    duration: 1500,
                });
            },
        });
    };

    // Handle Product Update
    const submitEditProduct = (product) => (e) => {
        e.preventDefault();

        const updatedProduct = data.products.find((p) => p.id === product.id);

        const formData = {
            name: updatedProduct.name,
            selling_price: updatedProduct.selling_price,
            next_selling_price: updatedProduct.next_selling_price,
            barcode_quota: updatedProduct.barcode_quota,
            stock_quantity: updatedProduct.stock_quantity,
            initial_quantity: updatedProduct.initial_quantity,
            barcode: updatedProduct.barcode,
            return_price: updatedProduct.return_price,
            is_selling: updatedProduct.is_selling,
            category_id: updatedProduct.category_id,
        };

        patch(route("backsite.supplier.update.product", supplier.id), {
            data: formData,
            preserveScroll: true,
            onError: (errors) => {
                toast({
                    title: "Error",
                    description: errors.message || "An error occurred",
                    duration: 1500,
                    variant: "destructive",
                });
            },
            onSuccess: () => {
                toast({
                    title: "Success",
                    description: `Product "${product.name}" has been updated`,
                    duration: 1500,
                });
            },
        });
    };

    const calculateReturnPrice = (sellingPrice, charityRate) => {
        const parsedPrice = parseFloat(sellingPrice) || 0;
        const deductionRate = 1 - (parseFloat(charityRate) || 0) / 100; // Deduction based on charity rate
        return Math.floor(parsedPrice * deductionRate).toString();
    };

    return (
        <Authenticated
            user={auth.user}
            header={
                <div className="flex justify-between items-center font-semibold text-xl text-gray-800 leading-tight">
                    <div>
                        Edit Supplier: {supplier.id} - [{supplier.no}]{" "}
                        {supplier.name}
                    </div>
                    <div
                        className={`p-2 rounded-md text-white ${
                            Number(supplier.year) < new Date().getFullYear()
                                ? "bg-red-500"
                                : Number(supplier.year) ===
                                    new Date().getFullYear()
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                        }`}
                    >
                        {supplier.year}
                    </div>
                </div>
            }
        >
            <Head title="Edit Supplier" />

            <div>
                <div className="  mx-auto sm:px-6 lg:px-8 flex flex-row gap-4 my-4">
                    <div className="bg-white overflow-hidden w-full shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {/* Next & Previos Supplier Button */}
                            <div className="flex justify-between">
                                <Link
                                    href={route(
                                        "backsite.supplier.edit",
                                        prevSupplierId,
                                    )}
                                    as="button"
                                    disabled={prevSupplierId < 1}
                                >
                                    <Button
                                        variant="secondary"
                                        disabled={prevSupplierId < 1}
                                    >
                                        Previous Supplier
                                    </Button>
                                </Link>
                                <Link
                                    as="button"
                                    disabled={nextSupplierId > 250}
                                    href={route(
                                        "backsite.supplier.edit",
                                        nextSupplierId,
                                    )}
                                >
                                    <Button
                                        variant="secondary"
                                        disabled={nextSupplierId > 250}
                                    >
                                        Next Supplier
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="  mx-auto sm:px-6 lg:px-8 flex flex-col md:flex-row gap-4">
                    <div className="bg-white overflow-hidden w-full max-w-full shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {/* Content here */}
                            <section className="w-full">
                                <header>
                                    <h2 className="text-lg font-medium text-gray-900">
                                        Supplier information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Change and modify related supplier
                                        information
                                    </p>
                                </header>
                                <Separator className="my-4" />

                                <form
                                    onSubmit={submitEditSupplier}
                                    className="mt-6 space-y-6"
                                >
                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="name"
                                                value="Name"
                                            />

                                            <TextInput
                                                id="name"
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "name",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.name}
                                                isFocused
                                                autoComplete="name"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.name}
                                            />
                                        </div>
                                        <div>
                                            <InputLabel
                                                htmlFor="no"
                                                value="No"
                                            />

                                            <TextInput
                                                id="no"
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "no",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.no}
                                                isFocused
                                                autoComplete="no"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.no}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="is_active"
                                            checked={Boolean(data.is_active)}
                                            onCheckedChange={(checked) =>
                                                setData(
                                                    "is_active",
                                                    checked === true,
                                                )
                                            }
                                        />
                                        <InputLabel
                                            htmlFor="is_active"
                                            value="Active (muncul di laporan & cetak barcode massal)"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.is_active}
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="contact"
                                            value="Contact"
                                        />

                                        <TextInput
                                            id="contact"
                                            type="text"
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    "contact",
                                                    e.target.value,
                                                )
                                            }
                                            value={data.contact}
                                            autoComplete="contact"
                                        />

                                        <InputError
                                            className="mt-2"
                                            message={errors.contact}
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="address"
                                            value="Alamat"
                                        />

                                        <TextInput
                                            id="address"
                                            type="text"
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    "address",
                                                    e.target.value,
                                                )
                                            }
                                            value={data.address}
                                            autoComplete="address"
                                        />

                                        <InputError
                                            className="mt-2"
                                            message={errors.address}
                                        />
                                    </div>

                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="w-full">
                                            <InputLabel
                                                htmlFor="charity_rate"
                                                value="Charity Rate"
                                            />

                                            <TextInput
                                                id="charity_rate"
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "charity_rate",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.charity_rate}
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.charity_rate}
                                            />
                                        </div>
                                        <div>
                                            <InputLabel
                                                htmlFor="year"
                                                value="Year"
                                            />

                                            <TextInput
                                                id="year"
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "year",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.year}
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.year}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-row justify-between gap-4">
                                        <div>
                                            <InputLabel
                                                htmlFor="bca_account_number"
                                                value="BCA Account"
                                            />

                                            <TextInput
                                                id="bca_account_number"
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 block max-w-32"
                                                onChange={(e) =>
                                                    setData(
                                                        "bca_account_number",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.bca_account_number}
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={
                                                    errors.bca_account_number
                                                }
                                            />
                                        </div>

                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="bca_account_name"
                                                value="BCA Name"
                                            />

                                            <TextInput
                                                id="bca_account_name"
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "bca_account_name",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.bca_account_name}
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={
                                                    errors.bca_account_name
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <Button disabled={processing}>
                                            Update
                                        </Button>

                                        <Link
                                            href={route(
                                                "backsite.supplier.index",
                                            )}
                                        >
                                            <Button variant="destructive">
                                                Cancel
                                            </Button>
                                        </Link>
                                    </div>
                                </form>
                            </section>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden w-full max-h-max shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <section className="w-full">
                                <header>
                                    <div className="flex justify-between items-center mb-2">
                                        <h2 className="text-lg font-medium text-gray-900">
                                            Product Information
                                        </h2>
                                        <p className="mt-1 text-sm text-gray-600">
                                            Change product information.
                                        </p>
                                    </div>
                                </header>
                                <Separator className="my-4" />
                                {can("product_create") && (
                                    <div className="mb-4">
                                        <AddProductForm
                                            supplier={supplier}
                                            categories={categories}
                                        />
                                    </div>
                                )}
                                <div>
                                    <Accordion
                                        type="single"
                                        collapsible
                                        className="w-full"
                                    >
                                        {data.products.map((product) => (
                                            <AccordionItem
                                                key={product.id}
                                                value={product.id.toString()}
                                            >
                                                <div className="flex items-center gap-4 px-2">
                                                    {/* ✅ Checkbox to toggle is_selling */}
                                                    <Checkbox
                                                        checked={
                                                            product.is_selling ===
                                                                "1" ||
                                                            product.is_selling ===
                                                                1
                                                        }
                                                        onCheckedChange={async (
                                                            checked,
                                                        ) => {
                                                            const isSellingValue =
                                                                checked
                                                                    ? "1"
                                                                    : "0";
                                                            const updatedProducts =
                                                                data.products.map(
                                                                    (p) =>
                                                                        p.id ===
                                                                        product.id
                                                                            ? {
                                                                                  ...p,
                                                                                  is_selling:
                                                                                      checked
                                                                                          ? "1"
                                                                                          : "0",
                                                                              }
                                                                            : p,
                                                                );
                                                            try {
                                                                const response =
                                                                    await axios.patch(
                                                                        route(
                                                                            "backsite.product.updateIsSelling",
                                                                            product.id,
                                                                        ),
                                                                        {
                                                                            is_selling:
                                                                                isSellingValue,
                                                                        },
                                                                    );

                                                                if (
                                                                    response.status ===
                                                                    200
                                                                ) {
                                                                    toast({
                                                                        title: "Success",
                                                                        description:
                                                                            "Product " +
                                                                            product.name +
                                                                            " updated successfully.",
                                                                        duration: 1500,
                                                                    });
                                                                    // Update local data state directly
                                                                    setData(
                                                                        "products",
                                                                        updatedProducts,
                                                                    );
                                                                } else {
                                                                    toast({
                                                                        title: "Error",
                                                                        description:
                                                                            "Failed to update product.",
                                                                        duration: 1500,
                                                                        variant:
                                                                            "destructive",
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
                                                                    variant:
                                                                        "destructive",
                                                                    duration: 1500,
                                                                });
                                                            }
                                                        }}
                                                    />

                                                    {/* 🔽 Accordion Trigger */}
                                                    <AccordionTrigger className="flex-1">
                                                        <div className="flex flex-row flex-wrap items-center gap-x-4 gap-y-1 w-full text-left">
                                                            <div>
                                                                {"[" +
                                                                    product.barcode +
                                                                    "]"}
                                                            </div>
                                                            <div className="w-48 truncate">
                                                                {product.name}
                                                            </div>
                                                            <div className="w-20">
                                                                {
                                                                    product.selling_price
                                                                }
                                                            </div>
                                                            <div className="w-20">
                                                                {"Quota: " +
                                                                    product.barcode_quota}
                                                            </div>
                                                            {product.next_selling_price !==
                                                                null &&
                                                                product.next_selling_price !==
                                                                    undefined && (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="border-transparent bg-amber-100 text-amber-700 font-semibold whitespace-nowrap"
                                                                    >
                                                                        {"Periode Depan: " +
                                                                            formatRupiah(
                                                                                product.next_selling_price,
                                                                            )}
                                                                    </Badge>
                                                                )}
                                                        </div>
                                                    </AccordionTrigger>
                                                </div>
                                                <AccordionContent>
                                                    <form
                                                        onSubmit={submitEditProduct(
                                                            product,
                                                        )}
                                                    >
                                                        <div className="space-y-4">
                                                            {/* Category Selection */}
                                                            <div>
                                                                <Select
                                                                    value={product.category_id.toString()}
                                                                    onValueChange={(
                                                                        value,
                                                                    ) => {
                                                                        setData(
                                                                            "products",
                                                                            data.products.map(
                                                                                (
                                                                                    p,
                                                                                ) =>
                                                                                    p.id ===
                                                                                    product.id
                                                                                        ? {
                                                                                              ...p,
                                                                                              category_id:
                                                                                                  value,
                                                                                          }
                                                                                        : p,
                                                                            ),
                                                                        );
                                                                    }}
                                                                >
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Select a category" />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {categories.map(
                                                                            (
                                                                                category,
                                                                            ) => (
                                                                                <SelectItem
                                                                                    key={
                                                                                        category.id
                                                                                    }
                                                                                    value={category.id.toString()}
                                                                                >
                                                                                    {
                                                                                        category.name
                                                                                    }
                                                                                </SelectItem>
                                                                            ),
                                                                        )}
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>

                                                            {/* Product Name */}
                                                            <div>
                                                                <InputLabel
                                                                    htmlFor={`name-${product.id}`}
                                                                    value="Name"
                                                                />
                                                                <TextInput
                                                                    id={`name-${product.id}`}
                                                                    className="mt-1 block w-full"
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setData(
                                                                            "products",
                                                                            data.products.map(
                                                                                (
                                                                                    p,
                                                                                ) =>
                                                                                    p.id ===
                                                                                    product.id
                                                                                        ? {
                                                                                              ...p,
                                                                                              name: e
                                                                                                  .target
                                                                                                  .value,
                                                                                          }
                                                                                        : p,
                                                                            ),
                                                                        )
                                                                    }
                                                                    value={
                                                                        product.name
                                                                    }
                                                                    required
                                                                    autoComplete="name"
                                                                />
                                                                <InputError
                                                                    className="mt-2"
                                                                    message={
                                                                        errors[
                                                                            `products.${product.id}.name`
                                                                        ]
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="flex flex-row justify-between gap-4">
                                                                {/* Selling Price */}
                                                                <div className="flex-1">
                                                                    <InputLabel
                                                                        htmlFor={`selling_price-${product.id}`}
                                                                        value="Selling Price"
                                                                    />
                                                                    <TextInput
                                                                        id={`selling_price-${product.id}`}
                                                                        type="text"
                                                                        className="mt-1 block w-full"
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            const newSellingPrice =
                                                                                parseFloat(
                                                                                    e.target.value.replace(
                                                                                        /\D/g,
                                                                                        "",
                                                                                    ),
                                                                                ) ||
                                                                                0; // Remove non-numeric characters
                                                                            const updatedProducts =
                                                                                data.products.map(
                                                                                    (
                                                                                        p,
                                                                                    ) => {
                                                                                        if (
                                                                                            p.id ===
                                                                                            product.id
                                                                                        ) {
                                                                                            const calculatedReturnPrice =
                                                                                                newSellingPrice -
                                                                                                (newSellingPrice *
                                                                                                    data.charity_rate) /
                                                                                                    100;
                                                                                            return {
                                                                                                ...p,
                                                                                                selling_price:
                                                                                                    newSellingPrice,
                                                                                                return_price:
                                                                                                    calculatedReturnPrice, // Update return_price dynamically
                                                                                            };
                                                                                        }
                                                                                        return p;
                                                                                    },
                                                                                );

                                                                            setData(
                                                                                "products",
                                                                                updatedProducts,
                                                                            ); // Update state
                                                                        }}
                                                                        value={
                                                                            product.selling_price
                                                                        }
                                                                        mask={{
                                                                            alias: "numeric",
                                                                            groupSeparator:
                                                                                ",",
                                                                            prefix: "Rp ",
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        className="mt-2"
                                                                        message={
                                                                            errors[
                                                                                `products.${product.id}.selling_price`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>

                                                                {/* Return Price */}
                                                                <div>
                                                                    <InputLabel
                                                                        htmlFor={`return_price-${product.id}`}
                                                                        value="Return Price"
                                                                    />
                                                                    <TextInput
                                                                        id={`return_price-${product.id}`}
                                                                        value={calculateReturnPrice(
                                                                            product.selling_price,
                                                                            data.charity_rate,
                                                                        )}
                                                                        className="mt-1 block max-w-36 bg-slate-200 hover:cursor-not-allowed"
                                                                        readOnly
                                                                        mask={{
                                                                            alias: "numeric",
                                                                            groupSeparator:
                                                                                ",",
                                                                            prefix: "Rp ",
                                                                        }}
                                                                    />

                                                                    <InputError
                                                                        message={
                                                                            errors[
                                                                                `products.${product.id}.return_price`
                                                                            ]
                                                                        }
                                                                        className="mt-2"
                                                                    />
                                                                </div>
                                                            </div>

                                                            <div className="flex flex-row justify-between gap-4">
                                                                {/* Next Period Selling Price */}
                                                                <div className="flex-1">
                                                                    <InputLabel
                                                                        htmlFor={`next_selling_price-${product.id}`}
                                                                        value="Harga Periode Depan"
                                                                    />
                                                                    <TextInput
                                                                        id={`next_selling_price-${product.id}`}
                                                                        type="text"
                                                                        className="mt-1 block w-full"
                                                                        placeholder="—"
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            const digits =
                                                                                e.target.value.replace(
                                                                                    /\D/g,
                                                                                    "",
                                                                                );
                                                                            const newNextSellingPrice =
                                                                                digits ===
                                                                                ""
                                                                                    ? null
                                                                                    : parseFloat(
                                                                                          digits,
                                                                                      );
                                                                            const updatedProducts =
                                                                                data.products.map(
                                                                                    (
                                                                                        p,
                                                                                    ) =>
                                                                                        p.id ===
                                                                                        product.id
                                                                                            ? {
                                                                                                  ...p,
                                                                                                  next_selling_price:
                                                                                                      newNextSellingPrice,
                                                                                              }
                                                                                            : p,
                                                                                );

                                                                            setData(
                                                                                "products",
                                                                                updatedProducts,
                                                                            );
                                                                        }}
                                                                        value={
                                                                            product.next_selling_price ??
                                                                            ""
                                                                        }
                                                                        mask={{
                                                                            alias: "numeric",
                                                                            groupSeparator:
                                                                                ",",
                                                                            prefix: "Rp ",
                                                                        }}
                                                                    />
                                                                    <InputError
                                                                        className="mt-2"
                                                                        message={
                                                                            errors[
                                                                                `products.${product.id}.next_selling_price`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>
                                                            </div>

                                                            <div className="flex flex-row justify-between gap-4">
                                                                {/* Barcode Quota */}
                                                                <div className="flex-1">
                                                                    <InputLabel
                                                                        htmlFor={`barcode_quota-${product.id}`}
                                                                        value="Barcode Quota"
                                                                    />
                                                                    <TextInput
                                                                        id={`barcode_quota-${product.id}`}
                                                                        type="text"
                                                                        className="mt-1 block w-full text-right"
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setData(
                                                                                "products",
                                                                                data.products.map(
                                                                                    (
                                                                                        p,
                                                                                    ) =>
                                                                                        p.id ===
                                                                                        product.id
                                                                                            ? {
                                                                                                  ...p,
                                                                                                  barcode_quota:
                                                                                                      e
                                                                                                          .target
                                                                                                          .value,
                                                                                              }
                                                                                            : p,
                                                                                ),
                                                                            )
                                                                        }
                                                                        value={
                                                                            product.barcode_quota
                                                                        }
                                                                    />
                                                                    <InputError
                                                                        className="mt-2"
                                                                        message={
                                                                            errors[
                                                                                `products.${product.id}.barcode_quota`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>

                                                                {/* Stock Quantity */}
                                                                <div>
                                                                    <InputLabel
                                                                        htmlFor={`stock_quantity-${product.id}`}
                                                                        value="Stock Quantity"
                                                                    />
                                                                    <TextInput
                                                                        id={`stock_quantity-${product.id}`}
                                                                        type="text"
                                                                        className="mt-1 block max-w-28 text-right"
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setData(
                                                                                "products",
                                                                                data.products.map(
                                                                                    (
                                                                                        p,
                                                                                    ) =>
                                                                                        p.id ===
                                                                                        product.id
                                                                                            ? {
                                                                                                  ...p,
                                                                                                  stock_quantity:
                                                                                                      e
                                                                                                          .target
                                                                                                          .value,
                                                                                              }
                                                                                            : p,
                                                                                ),
                                                                            )
                                                                        }
                                                                        value={
                                                                            product.stock_quantity
                                                                        }
                                                                    />
                                                                    <InputError
                                                                        className="mt-2"
                                                                        message={
                                                                            errors[
                                                                                `products.${product.id}.stock_quantity`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* Submit Button */}
                                                            <div className="flex items-center gap-4 mt-4">
                                                                <Button
                                                                    disabled={
                                                                        processing
                                                                    }
                                                                >
                                                                    Update
                                                                    Product
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </form>
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
