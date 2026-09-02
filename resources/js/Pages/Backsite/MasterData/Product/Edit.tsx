import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import { Checkbox } from "@/Components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { toast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Transition } from "@headlessui/react";
import { Head, Link, useForm } from "@inertiajs/react";
import { useEffect } from "react";

export default function ProductEdit({ auth, product, categories }) {
    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            supplier_id: product.supplier_id,
            category_id: product.product_category.id,
            name: product.name,
            selling_price: product.selling_price,
            stock_quantity: product.stock_quantity,
            return_price: product.return_price,
            barcode: product.barcode,
            barcode_quota: product.barcode_quota,
            initial_quantity: product.initial_quantity,
            is_carry_over: product.is_carry_over ?? false,
        });

    const calculateReturnPrice = (sellingPrice) => {
        const price = parseFloat(sellingPrice.replace(/\D/g, "")) || 0;
        return price - price * (product.supplier.charity_rate / 100);
    };

    const submit = (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
            category_id: data.category_id,
            name: data.name,
            selling_price: data.selling_price,
            stock_quantity: data.stock_quantity,
            return_price: data.return_price,
            barcode_quota: data.barcode_quota,
            initial_quantity: data.initial_quantity,
            is_carry_over: data.is_carry_over,
        };

        patch(route("backsite.product.update", product.id), {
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

    useEffect(() => {
        if (data.selling_price && data.supplier_id) {
            const calculatedReturnPrice = calculateReturnPrice(
                data.selling_price,
            );
            setData("return_price", calculatedReturnPrice);
        }
    }, [data.selling_price, data.supplier_id]);
    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Edit Product: {product.id}
                </h2>
            }
        >
            <Head title="Edit Product" />

            <div className="py-12">
                <div className="  mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {/* Content here */}
                            <section className="max-w-xl">
                                <header>
                                    <h2 className="text-lg font-medium text-gray-900">
                                        Product information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Edit the product information below.
                                    </p>
                                </header>

                                <form
                                    onSubmit={submit}
                                    className="mt-6 space-y-6"
                                >
                                    <div>
                                        <Select
                                            value={data.category_id.toString()}
                                            onValueChange={(value) => {
                                                setData("category_id", value);
                                                console.log(value);
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map((category) => (
                                                    <SelectItem
                                                        key={category.id}
                                                        value={category.id.toString()}
                                                    >
                                                        {category.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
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
                                                required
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
                                                htmlFor="barcode"
                                                value="Barcode"
                                            />

                                            <TextInput
                                                id="barcode"
                                                className="mt-1 max-w-40 text-right bg-slate-200 hover:cursor-not-allowed"
                                                onChange={(e) =>
                                                    setData(
                                                        "barcode",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.barcode}
                                                required
                                                disabled
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.name}
                                            />
                                        </div>
                                        <div>
                                            <InputLabel
                                                htmlFor="barcode_quota"
                                                value="Quota"
                                            />

                                            <TextInput
                                                id="barcode_quota"
                                                className="mt-1 max-w-16 text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "barcode_quota",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.barcode_quota}
                                                required
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.barcode_quota}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="selling_price"
                                                value="Selling Price"
                                            />

                                            <TextInput
                                                id="selling_price"
                                                type="text"
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "selling_price",
                                                        e.target.value.replace(
                                                            /\D/g,
                                                            "",
                                                        ),
                                                    )
                                                }
                                                mask={{
                                                    alias: "numeric",
                                                    groupSeparator: ",",
                                                    prefix: "Rp ",
                                                }}
                                                value={data.selling_price}
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.selling_price}
                                            />
                                        </div>

                                        <div>
                                            <InputLabel
                                                htmlFor="return_price"
                                                value="Return Price"
                                            />

                                            <TextInput
                                                id="return_price"
                                                onChange={(e) =>
                                                    setData(
                                                        "return_price",
                                                        e.target.value.replace(
                                                            /\D/g,
                                                            "",
                                                        ),
                                                    )
                                                }
                                                mask={{
                                                    alias: "numeric",
                                                    groupSeparator: ",",
                                                    prefix: "Rp ",
                                                }}
                                                value={data.return_price}
                                                className="mt-1 block w-full text-right bg-slate-200 hover:cursor-not-allowed"
                                                disabled
                                            />

                                            <InputError
                                                message={errors.return_price}
                                                className="mt-2"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="initial_quantity"
                                                value="Initial"
                                            />

                                            <TextInput
                                                id="initial_quantity"
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 block w-full text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "initial_quantity",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.initial_quantity}
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={
                                                    errors.initial_quantity
                                                }
                                            />
                                        </div>
                                        <div>
                                            <InputLabel
                                                htmlFor="stock_quantity"
                                                value="Stock"
                                            />

                                            <TextInput
                                                id="stock_quantity"
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 block w-full text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "stock_quantity",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.stock_quantity}
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.stock_quantity}
                                            />
                                        </div>
                                    </div>

                                    {/*
                                      * Carry-over (issue #85). Off for every
                                      * normal vendor product: the vendor takes
                                      * unsold goods home the same day. On only
                                      * for church-owned freezer stock, which
                                      * legitimately sits across weeks.
                                      */}
                                    <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
                                        <div className="flex items-start gap-3">
                                            <Checkbox
                                                id="is_carry_over"
                                                checked={data.is_carry_over}
                                                onCheckedChange={(checked) =>
                                                    setData(
                                                        "is_carry_over",
                                                        checked === true,
                                                    )
                                                }
                                                className="mt-1"
                                            />

                                            <div className="flex-1">
                                                <InputLabel
                                                    htmlFor="is_carry_over"
                                                    value="Stok boleh mengendap (carry-over)"
                                                    className="cursor-pointer"
                                                />

                                                <p className="mt-1 text-sm text-gray-600">
                                                    Sisa stok tidak direset ke 0
                                                    tiap minggu. Hanya untuk
                                                    produk milik Gereja yang
                                                    memang disimpan lintas
                                                    minggu, misal es krim di
                                                    freezer. Produk vendor biasa
                                                    biarkan tidak dicentang —
                                                    barang wajib dibawa pulang
                                                    dan disetor ulang minggu
                                                    depan.
                                                </p>

                                                <InputError
                                                    className="mt-2"
                                                    message={
                                                        errors.is_carry_over
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <Button disabled={processing}>
                                            Update
                                        </Button>

                                        <Link
                                            href={route(
                                                "backsite.product.index",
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
                                                Product updated.
                                            </p>
                                        </Transition>
                                    </div>
                                </form>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
