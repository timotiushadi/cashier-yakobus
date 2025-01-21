import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/Components/ui/accordion";
import { Button } from "@/Components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { Separator } from "@/Components/ui/separator";
import { toast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Transition } from "@headlessui/react";
import { Head, Link, useForm } from "@inertiajs/react";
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
            products: supplier.product.map((product) => ({
                id: product.id,
                name: product.name,
                category_id: product.category_id,
                selling_price: product.selling_price,
                stock_quantity: product.stock_quantity,
                barcode_quota: product.barcode_quota,
                initial_quantity: product.initial_quantity,
                barcode: product.barcode,
                return_price: product.return_price,
                is_selling: product.is_selling,
            })),
        });

    const submitEditSupplier = (e) => {
        e.preventDefault();

        const formData = {
            id: data.id,
            name: data.name,
            contact: data.contact,
            address: data.address,
            charity_rate: data.charity_rate,
            bca_account_number: data.bca_account_number,
            bca_account_name: data.bca_account_name,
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
            barcode_quota: updatedProduct.barcode_quota,
            stock_quantity: updatedProduct.stock_quantity,
            initial_quantity: updatedProduct.initial_quantity,
            barcode: updatedProduct.barcode,
            return_price: updatedProduct.return_price,
            is_selling: updatedProduct.is_selling,
            category_id: updatedProduct.category_id,
        };

        patch(route("backsite.supplier.update.product", product.id), {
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

    useEffect(() => {
        const updatedProducts = data.products.map((product) => {
            const calculatedReturnPrice = calculateReturnPrice(
                product.selling_price,
                data.charity_rate, // Use supplier's charity rate
            );
            return { ...product, return_price: calculatedReturnPrice };
        });

        // Update the state with the recalculated return prices
        setData("products", updatedProducts);
    }, [data.products, data.charity_rate]);

    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Edit Supplier: {supplier.id}
                </h2>
            }
        >
            <Head title="Edit Supplier" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 flex flex-col md:flex-row gap-4">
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
                                    <div>
                                        <InputLabel
                                            htmlFor="name"
                                            value="Name"
                                        />

                                        <TextInput
                                            id="name"
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData("name", e.target.value)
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

                                    <div>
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
                                            htmlFor="bca_account_number"
                                            value="BCA Account Number"
                                        />

                                        <TextInput
                                            id="bca_account_number"
                                            type="text"
                                            inputMode="numeric"
                                            className="mt-1 block w-full"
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
                                            message={errors.bca_account_number}
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="bca_account_name"
                                            value="BCA Account Name"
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
                                            message={errors.bca_account_name}
                                        />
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

                                        <Transition
                                            show={recentlySuccessful}
                                            enter="transition ease-in-out"
                                            enterFrom="opacity-0"
                                            leave="transition ease-in-out"
                                            leaveTo="opacity-0"
                                        >
                                            <p className="text-sm text-gray-600">
                                                Supplier updated.
                                            </p>
                                        </Transition>
                                    </div>
                                </form>
                            </section>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden w-full max-h-max shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <section className="w-full">
                                <header>
                                    <h2 className="text-lg font-medium text-gray-900">
                                        Product Information
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-600">
                                        Change product information.
                                    </p>
                                </header>
                                <Separator className="my-4" />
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
                                                <AccordionTrigger>
                                                    {"[" + product.id + "]"}
                                                    {product.name} - Stock:{" "}
                                                    {product.stock_quantity}
                                                </AccordionTrigger>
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

                                                            {/* Selling Price */}
                                                            <div>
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
                                                                    value={
                                                                        product.return_price ||
                                                                        ""
                                                                    }
                                                                    className="mt-1 block w-full"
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

                                                            {/* Barcode Quota */}
                                                            <div>
                                                                <InputLabel
                                                                    htmlFor={`barcode_quota-${product.id}`}
                                                                    value="Barcode Quota"
                                                                />
                                                                <TextInput
                                                                    id={`barcode_quota-${product.id}`}
                                                                    type="text"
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
