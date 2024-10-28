import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import { toast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Transition } from "@headlessui/react";
import { Head, Link, useForm } from "@inertiajs/react";

export default function ProductEdit({ auth, supplier }) {
    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: supplier.name,
            contact: supplier.contact,
            address: supplier.address,
            charity_rate: supplier.charity_rate,
            bca_account_number: supplier.bca_account_number,
            bca_account_name: supplier.bca_account_name,
        });

    const submit = (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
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
                    title: "Success",
                    description: errors.message,
                    duration: 1500,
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

    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Edit Supplier: {supplier.id}
                </h2>
            }
        >
            <Head title="Edit Product" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            {/* Content here */}
                            <section className="max-w-xl">
                                <header>
                                    <h2 className="text-lg font-medium text-gray-900">
                                        Supplier information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Change and modify related supplier
                                        information
                                    </p>
                                </header>

                                <form
                                    onSubmit={submit}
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
                </div>
            </div>
        </Authenticated>
    );
}
