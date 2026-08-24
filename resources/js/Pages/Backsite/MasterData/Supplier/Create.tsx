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
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, useForm } from "@inertiajs/react";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function ProductCreate({ auth }) {
    const [supplierNumbers, setSupplierNumbers] = useState([]);
    const [loadingNumbers, setLoadingNumbers] = useState(false);
    const { data, setData, post, errors, processing, recentlySuccessful } =
        useForm({
            no: "",
            contact: "",
            address: "",
            name: "",
            is_special: 0,
            bca_account_name: "",
            bca_account_number: "",
            charity_rate: "10",
            year: "2026",
        });

    const submit = async (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
            no: data.no,
            contact: data.contact,
            address: data.address,
            name: data.name,
            is_special: data.is_special,
            bca_account_name: data.bca_account_name,
            bca_account_number: data.bca_account_number,
            charity_rate: data.charity_rate,
            year: data.year,
        };

        try {
            console.log("Data to send:", formData);

            const response = await axios.post(
                route("backsite.supplier.store"),
                formData,
            );

            console.log("Response:", response);

            if (response.status === 201) {
                // 201 Created untuk POST request
                toast({
                    title: "Success",
                    description: "Supplier has been successfully created.",
                    duration: 5000,
                });
            } else {
                throw new Error("Unexpected server response.");
            }
        } catch (error) {
            console.error("Error:", error);

            if (error.response) {
                const { status, data } = error.response;

                if (status === 422) {
                    // Menangani validasi error
                    console.log("Validation errors:", data.errors);

                    Object.keys(data.errors).forEach((key) => {
                        toast({
                            title: "Validation Error",
                            description: data.errors[key].join(" "), // Gabungkan semua pesan error
                            variant: "destructive",
                            duration: 5000,
                        });
                    });
                } else {
                    // Menangani error lainnya
                    toast({
                        title: "Server Error",
                        description: data.message || "Something went wrong.",
                        variant: "destructive",
                        duration: 5000,
                    });
                }
            } else {
                // Menangani error koneksi
                toast({
                    title: "Network Error",
                    description: "Failed to connect to the server.",
                    variant: "destructive",
                    duration: 5000,
                });
            }
        }
    };

    const fetchSupplierNumbers = async () => {
        setLoadingNumbers(true);
        try {
            const response = await axios.get(
                route("api.supplier.available-number"),
                {
                    params: {
                        year: data.year,
                    },
                },
            );
            setSupplierNumbers(response.data.numbers);
        } catch (error) {
            console.error("Error fetching supplier numbers:", error);
            setSupplierNumbers([]);
        } finally {
            setLoadingNumbers(false);
        }
    };

    // Numbers are scoped per year - a number picked for one year may not be
    // available (or may wrongly still look picked) once the year changes.
    useEffect(() => {
        setData("no", "");
        fetchSupplierNumbers();
    }, [data.year]);

    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Create Supplier
                </h2>
            }
        >
            <Head title="Create Supplier" />

            <div className="py-12">
                <div className="  mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {/* Content here */}
                            <section className="max-w-xl">
                                <header>
                                    <h2 className="text-lg font-medium text-gray-900">
                                        Supplier information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Create a Supplier here based on what
                                        information should added
                                    </p>
                                </header>

                                <form
                                    onSubmit={submit}
                                    className="mt-6 space-y-6"
                                >
                                    <div className="flex flex-row justify-between items-center gap-4">
                                        <div className="flex flex-col gap-2">
                                            <InputLabel
                                                htmlFor="supplier_no"
                                                value="Number Supplier"
                                            />
                                            <Select
                                                value={data.no}
                                                onValueChange={(value) =>
                                                    setData("no", value)
                                                }
                                                onOpenChange={(open) =>
                                                    open &&
                                                    fetchSupplierNumbers()
                                                }
                                            >
                                                <SelectTrigger
                                                    id="no"
                                                    className="w-fit"
                                                >
                                                    <SelectValue placeholder="Pilih Nomor" />
                                                </SelectTrigger>

                                                <SelectContent>
                                                    {loadingNumbers ? (
                                                        <div className="flex justify-center items-center py-2 text-muted-foreground">
                                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                            Loading...
                                                        </div>
                                                    ) : supplierNumbers.length >
                                                      0 ? (
                                                        supplierNumbers.map(
                                                            (num) => (
                                                                <SelectItem
                                                                    key={num}
                                                                    value={num.toString()}
                                                                >
                                                                    {num}
                                                                </SelectItem>
                                                            ),
                                                        )
                                                    ) : (
                                                        <div className="text-center py-2 text-sm text-gray-500">
                                                            Tidak ada nomor
                                                            tersedia
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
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
                                                required
                                                isFocused
                                                autoComplete="name"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.name}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="w-42">
                                            <InputLabel
                                                htmlFor="contact"
                                                value="Contact"
                                            />
                                            <TextInput
                                                id="contact"
                                                className="mt-1 block w-full text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "contact",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                isFocused
                                                autoComplete="contact"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.contact}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="address"
                                                value="Address"
                                            />
                                            <TextInput
                                                id="address"
                                                className="mt-1 block w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "address",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                isFocused
                                                autoComplete="address"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.address}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="bca_account_name"
                                                value="BCA Account Name"
                                            />
                                            <TextInput
                                                id="bca_account_name"
                                                className="mt-1 w-full"
                                                onChange={(e) =>
                                                    setData(
                                                        "bca_account_name",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                isFocused
                                                autoComplete="bca_account_name"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={
                                                    errors.bca_account_name
                                                }
                                            />
                                        </div>
                                        <div className="w-42">
                                            <InputLabel
                                                htmlFor="bca_account_number"
                                                value="BCA Account Number"
                                            />
                                            <TextInput
                                                id="bca_account_number"
                                                className="mt-1 w-full text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "bca_account_number",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                isFocused
                                                autoComplete="bca_account_number"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={
                                                    errors.bca_account_number
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="charity_rate"
                                                value="Charity Rate (%)"
                                            />
                                            <TextInput
                                                id="charity_rate"
                                                className="mt-1 block w-full text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "charity_rate",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.charity_rate}
                                                required
                                                isFocused
                                                autoComplete="charity_rate"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.charity_rate}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <InputLabel
                                                htmlFor="year"
                                                value="Year"
                                            />
                                            <TextInput
                                                id="year"
                                                className="mt-1 block w-full text-right"
                                                onChange={(e) =>
                                                    setData(
                                                        "year",
                                                        e.target.value,
                                                    )
                                                }
                                                value={data.year}
                                                required
                                                isFocused
                                                autoComplete="year"
                                            />

                                            <InputError
                                                className="mt-2"
                                                message={errors.year}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Button disabled={processing}>
                                            Create
                                        </Button>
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
