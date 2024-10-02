import Checkbox from "@/Components/Checkbox";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Transition } from "@headlessui/react";
import { Head, useForm } from "@inertiajs/react";

export default function ProductCreate({ auth }) {
    const { data, setData, post, errors, processing, recentlySuccessful } =
        useForm({
            contact: "",
            address: "",
            name: "",
            is_special: 0,
        });

    const submit = (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
            contact: data.contact,
            address: data.address,
            name: data.name,
            is_special: data.is_special,
        };

        post(route("backsite.supplier.store"), {
            data: formData,
            preserveScroll: true,
            onProgress: () => {
                console.log(formData);
            },
            onError: (errors) => {
                console.error(errors);
            },
        });
    };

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
                                        Create a Supplier here based on what
                                        information should added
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
                                            htmlFor="contact"
                                            value="Contact"
                                        />
                                        <TextInput
                                            id="contact"
                                            className="mt-1 block w-full"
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
                                    <div>
                                        <InputLabel
                                            htmlFor="address"
                                            value="Adress"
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

                                    <div>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="is_special"
                                                className="mt-1"
                                                checked={data.is_special === 1}
                                                onChange={(e) =>
                                                    setData(
                                                        "is_special",
                                                        e.target.checked
                                                            ? 1
                                                            : 0,
                                                    )
                                                }
                                                autoComplete="is_special"
                                            />
                                            <InputLabel
                                                htmlFor="is_special"
                                                value="Does this supplier have special discount price?"
                                            />
                                        </div>

                                        <InputError
                                            className="mt-2"
                                            message={errors.is_special}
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
                                                Supplier created.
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
