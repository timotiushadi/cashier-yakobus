import MultipleSelector from "@/Components/Atom/MultipleSelect";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Transition } from "@headlessui/react";
import { Head, Link, useForm } from "@inertiajs/react";
import { useEffect, useState } from "react";

export default function ProductEdit({
    auth,
    roles,
    permissions,
    role_permissions,
}) {
    const [selectedPermission, setSelectedPermission] = useState([]);

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: roles.name,
            description: roles.description,
        });

    const submit = (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
            name: data.name,
            description: data.description,
        };

        patch(route("backsite.management-access.role.update", roles.id), {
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

    // Set initial selected permissions based on what the user already has
    useEffect(() => {
        setSelectedPermission(
            role_permissions.map((role_permission) => role_permission.id),
        );
    }, [role_permissions]);

    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Edit Product: {roles.name}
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
                                        Role information
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Create a Role here based on what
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
                                    {/* Multiple select to select any permission for this role */}
                                    <div>
                                        <InputLabel
                                            htmlFor="permission"
                                            value="Permission"
                                        />
                                        <MultipleSelector
                                            defaultOptions={permissions.map(
                                                (permission) => ({
                                                    label: permission.title,
                                                    value: permission.id,
                                                }),
                                            )}
                                            placeholder="Select permission you like..."
                                            emptyIndicator={
                                                <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                                                    no results found.
                                                </p>
                                            }
                                        />
                                        <div className="mt-2">
                                            {selectedPermission.map(
                                                (permissionId) => {
                                                    const permission =
                                                        permissions.find(
                                                            (p) =>
                                                                p.id ===
                                                                permissionId,
                                                        );
                                                    return (
                                                        <div key={permissionId}>
                                                            {permission?.name}
                                                        </div>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Button disabled={processing}>
                                            Update
                                        </Button>

                                        <Link
                                            href={route(
                                                "backsite.management-access.role.index",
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
