import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import SupplierInfo from "@/Components/Product/SupplierInfo";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { toast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Transition } from "@headlessui/react";
import { Head, useForm } from "@inertiajs/react";
import { useEffect, useState } from "react";

export default function ProductCreate({ auth, categories, suppliers }) {
    const [selectedSupplier, setSelectedSupplier] = useState(null);

    // Suppliers arrive sorted by year (newest first).
    const years: string[] = Array.from(
        new Set<string>(suppliers.map((sup) => String(sup.year))),
    );
    const currentYear = String(new Date().getFullYear());
    const [selectedYear, setSelectedYear] = useState(
        years.includes(currentYear) ? currentYear : (years[0] ?? currentYear),
    );

    const {
        data,
        setData,
        post,
        errors,
        processing,
        recentlySuccessful,
        reset,
    } = useForm({
        supplier_no: "",
        supplier_id: "",
        category_id: "",
        name: "",
        selling_price: "",
        stock_quantity: "",
        return_price: 0,
        is_selling: false,
        barcode_quota: "",
        year: "",
    });

    const calculateReturnPrice = (sellingPrice, supplierID) => {
        const price = parseFloat(sellingPrice.replace(/\D/g, "")) || 0;
        const supplier = suppliers.find((sup) => sup.id === Number(supplierID));

        // guard against undefined
        const charityRate = supplier?.charity_rate ?? 0;
        return price - price * (charityRate / 100);
    };

    const submit = (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
            supplier_no: data.supplier_no,
            supplier_id: data.supplier_id,
            category_id: data.category_id,
            name: data.name,
            selling_price: data.selling_price,
            stock_quantity: data.stock_quantity,
            return_price: data.return_price,
            is_selling: data.is_selling,
            barcode_quota: data.barcode_quota,
            year: data.year,
        };

        post(route("backsite.product.store"), {
            data: formData,
            preserveScroll: true,
            onStart: () => {
                console.dir(formData);
            },
            onError: (errors) => {
                console.error("Error occurred:", errors);

                toast({
                    title: "Error",
                    description:
                        errors.message ||
                        "An error occurred while creating the product.",
                    duration: 2000,
                    variant: "destructive",
                });
            },
            onSuccess: () => {
                toast({
                    title: "Success",
                    description: "Product created successfully.",
                    duration: 1500,
                });
            },
        });
    };

    useEffect(() => {
        if (data.selling_price && data.supplier_id) {
            const calculatedReturnPrice = calculateReturnPrice(
                data.selling_price,
                data.supplier_id,
            );
            setData("return_price", calculatedReturnPrice);
        }
    }, [data.selling_price, data.supplier_id]);

    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Create Product
                </h2>
            }
        >
            <Head title="Create new Product" />

            <div className="py-12">
                <div className="mx-auto sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between gap-6">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg flex-1">
                        <div className="p-6 text-gray-900">
                            {/* Content here */}
                            <section className="">
                                <header>
                                    <h2 className="text-lg font-medium text-gray-900">
                                        Product information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Create a product here based on what
                                        information should added
                                    </p>
                                </header>

                                <form
                                    onSubmit={submit}
                                    className="mt-6 space-y-6"
                                >
                                    <div className="flex flex-row justify-between gap-4">
                                        <div>
                                            <InputLabel value="Year" />
                                            <Select
                                                value={selectedYear}
                                                onValueChange={(value) => {
                                                    setSelectedYear(value);
                                                    // Clear the supplier picked from another year.
                                                    setData((prev) => ({
                                                        ...prev,
                                                        supplier_id: "",
                                                        supplier_no: "",
                                                        year: "",
                                                    }));
                                                    setSelectedSupplier(null);
                                                }}
                                            >
                                                <SelectTrigger className="min-w-24">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {years.map((year) => (
                                                        <SelectItem
                                                            key={year}
                                                            value={year}
                                                        >
                                                            {year}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="supplier_id"
                                                value="Supplier"
                                            />
                                            <Select
                                                value={
                                                    data.supplier_id
                                                        ? String(
                                                              data.supplier_id,
                                                          )
                                                        : ""
                                                }
                                                onValueChange={(value) => {
                                                    const selected =
                                                        suppliers.find(
                                                            (sup) =>
                                                                String(
                                                                    sup.id,
                                                                ) === value,
                                                        );
                                                    console.log(selected);
                                                    if (selected) {
                                                        setData((prev) => ({
                                                            ...prev,
                                                            supplier_id:
                                                                selected.id,
                                                            supplier_no:
                                                                selected.no,
                                                            year: selected.year,
                                                        }));
                                                        setSelectedSupplier(
                                                            selected,
                                                        );
                                                    }
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a supplier" />
                                                </SelectTrigger>

                                                <SelectContent className="max-h-72 overflow-y-auto">
                                                    <SelectGroup>
                                                        <SelectLabel>
                                                            Supplier
                                                        </SelectLabel>
                                                        {suppliers
                                                            .filter(
                                                                (sup) =>
                                                                    String(
                                                                        sup.year,
                                                                    ) ===
                                                                    selectedYear,
                                                            )
                                                            .map(
                                                            (supplier) => (
                                                                <SelectItem
                                                                    key={
                                                                        supplier.id
                                                                    }
                                                                    value={String(
                                                                        supplier.id,
                                                                    )}
                                                                >
                                                                    [
                                                                    {
                                                                        supplier.no
                                                                    }{" "}
                                                                    -{" "}
                                                                    {
                                                                        supplier.year
                                                                    }
                                                                    ] -{" "}
                                                                    {
                                                                        supplier.name
                                                                    }
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <InputLabel
                                                htmlFor="category_id"
                                                value="Category"
                                            />
                                            <Select
                                                onValueChange={(value) => {
                                                    setData(
                                                        "category_id",
                                                        value,
                                                    );
                                                }}
                                            >
                                                <SelectTrigger className="min-w-48">
                                                    <SelectValue placeholder="Select a category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {categories.map(
                                                        (category) => (
                                                            <SelectItem
                                                                key={
                                                                    category.id
                                                                }
                                                                value={category.id.toString()}
                                                            >
                                                                {category.name}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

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
                                            required
                                            isFocused
                                            autoComplete="name"
                                        />

                                        <InputError
                                            className="mt-2"
                                            message={errors.name}
                                        />
                                    </div>

                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="stock_quantity"
                                                value="Stock Quantity"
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
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.stock_quantity}
                                            />
                                        </div>
                                        <div>
                                            <InputLabel
                                                htmlFor="barcode_quota"
                                                value="Quota"
                                            />

                                            <TextInput
                                                id="barcode_quota"
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 block w-72 text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "barcode_quota",
                                                        e.target.value,
                                                    )
                                                }
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.barcode_quota}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <div>
                                                <InputLabel
                                                    htmlFor="selling_price"
                                                    value="Selling Price"
                                                />

                                                <TextInput
                                                    id="selling_price"
                                                    type="text"
                                                    className="mt-1 block w-full text-right"
                                                    onChange={(e) => {
                                                        setData(
                                                            "selling_price",
                                                            e.target.value.replace(
                                                                /\D/g,
                                                                "",
                                                            ),
                                                        );
                                                    }}
                                                    mask={{
                                                        alias: "numeric",
                                                        groupSeparator: ",",
                                                        prefix: "Rp ",
                                                    }}
                                                />

                                                <InputError
                                                    className="mt-2"
                                                    message={
                                                        errors.selling_price
                                                    }
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <InputLabel
                                                htmlFor="return_price"
                                                value="Return Price"
                                            />

                                            <TextInput
                                                id="return_price"
                                                value={data.return_price}
                                                type="text"
                                                className="mt-1 block w-full bg-slate-200 hover:cursor-not-allowed text-right"
                                                autoComplete="new-return_price"
                                                mask={{
                                                    alias: "numeric",
                                                    groupSeparator: ",",
                                                    prefix: "Rp ",
                                                }}
                                                disabled
                                            />

                                            <InputError
                                                message={errors.return_price}
                                                className="mt-2"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Button disabled={processing}>
                                            Create
                                        </Button>

                                        <Transition
                                            show={recentlySuccessful}
                                            enter="transition ease-in-out"
                                            enterFrom="opacity-0"
                                            leave="transition ease-in-out"
                                            leaveTo="opacity-0"
                                        >
                                            <p className="text-sm text-gray-600">
                                                Product created.
                                            </p>
                                        </Transition>
                                    </div>
                                </form>
                            </section>
                        </div>
                    </div>
                    <SupplierInfo supplier={selectedSupplier} />
                </div>
            </div>
        </Authenticated>
    );
}
