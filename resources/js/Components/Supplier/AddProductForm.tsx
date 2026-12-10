import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useForm } from "@inertiajs/react";
import { FormEvent } from "react";

export default function AddProductForm({ supplier, categories }) {
    const { data, setData, post, transform, errors, processing, reset } =
        useForm({
            category_id: "",
            name: "",
            selling_price: "",
            stock_quantity: "",
            barcode_quota: "",
        });

    // Uses the saved charity rate, not unsaved edits in the supplier form.
    const returnPrice = Math.floor(
        Number(data.selling_price) *
            (1 - (Number(supplier.charity_rate) || 0) / 100),
    );

    const submit = (e: FormEvent) => {
        e.preventDefault();

        transform((form) => ({
            ...form,
            supplier_id: supplier.id,
            supplier_no: supplier.no,
            year: supplier.year,
            return_price: returnPrice,
        }));

        post(route("backsite.product.store"), {
            preserveScroll: true,
            onSuccess: () => {
                toast({
                    title: "Success",
                    description: `Product "${data.name}" has been added`,
                    duration: 1500,
                });
                // Category stays selected for the next menu.
                reset(
                    "name",
                    "selling_price",
                    "stock_quantity",
                    "barcode_quota",
                );
            },
            onError: (errors) => {
                toast({
                    title: "Error",
                    description:
                        Object.values(errors)[0] || "Failed to add product.",
                    duration: 2000,
                    variant: "destructive",
                });
            },
        });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-4 rounded-md border border-dashed p-4"
        >
            <h3 className="font-medium text-gray-900">Tambah Menu Baru</h3>

            <div>
                <Select
                    value={data.category_id}
                    onValueChange={(value) => setData("category_id", value)}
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
                <InputError className="mt-2" message={errors.category_id} />
            </div>

            <div>
                <InputLabel htmlFor="new_name" value="Name" />
                <TextInput
                    id="new_name"
                    className="mt-1 block w-full"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    required
                />
                <InputError className="mt-2" message={errors.name} />
            </div>

            <div className="flex flex-row justify-between gap-4">
                <div className="flex-1">
                    <InputLabel
                        htmlFor="new_selling_price"
                        value="Selling Price"
                    />
                    <TextInput
                        id="new_selling_price"
                        inputMode="numeric"
                        className="mt-1 block w-full text-right"
                        value={data.selling_price}
                        onChange={(e) =>
                            setData(
                                "selling_price",
                                e.target.value.replace(/\D/g, ""),
                            )
                        }
                        required
                    />
                    <InputError
                        className="mt-2"
                        message={errors.selling_price}
                    />
                </div>
                <div>
                    <InputLabel
                        htmlFor="new_return_price"
                        value="Return Price"
                    />
                    <TextInput
                        id="new_return_price"
                        className="mt-1 block max-w-36 bg-slate-200 text-right hover:cursor-not-allowed"
                        value={returnPrice}
                        readOnly
                    />
                </div>
            </div>

            <div className="flex flex-row justify-between gap-4">
                <div className="flex-1">
                    <InputLabel
                        htmlFor="new_barcode_quota"
                        value="Barcode Quota"
                    />
                    <TextInput
                        id="new_barcode_quota"
                        inputMode="numeric"
                        className="mt-1 block w-full text-right"
                        value={data.barcode_quota}
                        onChange={(e) =>
                            setData(
                                "barcode_quota",
                                e.target.value.replace(/\D/g, ""),
                            )
                        }
                        required
                    />
                    <InputError
                        className="mt-2"
                        message={errors.barcode_quota}
                    />
                </div>
                <div>
                    <InputLabel
                        htmlFor="new_stock_quantity"
                        value="Stock Quantity"
                    />
                    <TextInput
                        id="new_stock_quantity"
                        inputMode="numeric"
                        className="mt-1 block max-w-28 text-right"
                        value={data.stock_quantity}
                        onChange={(e) =>
                            setData(
                                "stock_quantity",
                                e.target.value.replace(/\D/g, ""),
                            )
                        }
                        required
                    />
                    <InputError
                        className="mt-2"
                        message={errors.stock_quantity}
                    />
                </div>
            </div>

            <Button disabled={processing || !data.category_id}>
                Tambah Menu
            </Button>
        </form>
    );
}
