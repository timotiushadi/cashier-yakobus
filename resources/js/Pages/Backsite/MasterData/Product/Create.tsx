import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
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
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Transition } from "@headlessui/react";
import { Head, useForm } from "@inertiajs/react";
import { useEffect } from "react";

export default function ProductCreate({ auth, categories, suppliers }) {
    console.log(suppliers);
    const { data, setData, post, errors, processing, recentlySuccessful } =
        useForm({
            supplier_id: "",
            category_id: "",
            name: "",
            description: "",
            selling_price: "",
            stock_quantity: "",
            return_price: 0,
        });

    const calculateReturnPrice = (sellingPrice, supplierId) => {
        const price = parseFloat(sellingPrice.replace(/\D/g, "")) || 0;
        let discount = 0.1; // Default discount (10%)

        // Apply discount based on supplier ID
        if (supplierId === "1") {
            discount = 0.15; // 15% discount for supplier with ID 1
        } else if (supplierId === "2") {
            discount = 0.3; // 30% discount for supplier with ID 2
        }

        return price - price * discount;
    };

    const submit = (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
            supplier_id: data.supplier_id,
            category_id: data.category_id,
            name: data.name,
            description: data.description,
            selling_price: data.selling_price,
            stock_quantity: data.stock_quantity,
            return_price: data.return_price,
        };

        post(route("backsite.product.store"), {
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
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {/* Content here */}
                            <section className="max-w-xl">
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
                                    <div>
                                        <InputLabel
                                            htmlFor="supplier_id"
                                            value="Supplier"
                                        />
                                        <Select
                                            onValueChange={(value) => {
                                                setData("supplier_id", value);
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a supplier" />
                                            </SelectTrigger>
                                            <SelectContent className="overflow-y-hidden max-h-72">
                                                <SelectGroup>
                                                    <SelectLabel>
                                                        Supplier
                                                    </SelectLabel>
                                                    {suppliers.map(
                                                        (supplier) => (
                                                            <SelectItem
                                                                key={
                                                                    supplier.id
                                                                }
                                                                value={supplier.id.toString()}
                                                            >
                                                                {supplier.name}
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
                                                setData("category_id", value);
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

                                    <div>
                                        <InputLabel
                                            htmlFor="description"
                                            value="Description"
                                        />

                                        <TextInput
                                            id="description"
                                            type="text"
                                            className="mt-1 block w-full"
                                            onChange={(e) =>
                                                setData(
                                                    "description",
                                                    e.target.value,
                                                )
                                            }
                                            required
                                            autoComplete="description"
                                        />

                                        <InputError
                                            className="mt-2"
                                            message={errors.description}
                                        />
                                    </div>

                                    <div>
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
                                        />

                                        <InputError
                                            className="mt-2"
                                            message={errors.selling_price}
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="stock_quantity"
                                            value="Stock Quantity"
                                        />

                                        <TextInput
                                            id="stock_quantity"
                                            type="text"
                                            inputMode="numeric"
                                            className="mt-1 block w-full"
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
                                            htmlFor="return_price"
                                            value="Cost Price"
                                        />

                                        <TextInput
                                            id="return_price"
                                            value={data.return_price}
                                            type="text"
                                            className="mt-1 block w-full"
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
                </div>
            </div>
        </Authenticated>
    );
}
