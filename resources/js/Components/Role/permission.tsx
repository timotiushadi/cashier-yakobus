import { toast } from "@/hooks/use-toast";
import usePermission from "@/hooks/use-permission";
import { Link, useForm } from "@inertiajs/react";
import axios from "axios";
import { useEffect, useState } from "react";
import Select from "react-select";
import InputLabel from "../InputLabel";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";

export default function EditPermission({ roles, all_permissions }) {
    const { can } = usePermission();
    const [permissionToUpdate, setPermissionToUpdate] = useState({});
    const [permission, setPermission] = useState(
        roles.permission.map((permission) => ({
            value: permission.id,
            label: permission.title,
        })),
    );

    const [availablePermissions, setAvailablePermissions] = useState(
        all_permissions.filter(
            (permission) =>
                !roles.permission
                    .map((permission) => permission.id)
                    .includes(permission.id),
        ),
    );

    const { data, setData, patch, reset } = useForm({
        permissionToSync: "",
    });

    console.log(availablePermissions);

    const handleOnChange = (selectedOptions) => {
        const selectedValues = selectedOptions.value;

        // Set the selected values to the form state
        setData("permissionToSync", selectedValues);

        console.log("Updated permissionToSync:", data.permissionToSync); // Debug to check the values
    };

    const handleDetachPermission = (permissionId) => {
        axios
            .patch(route("backsite.management-access.role.detach", roles.id), {
                permission: permissionId,
            })
            .then((response) => {
                // Update the UI by filtering out the detached permission
                setPermission((prevPermissions) =>
                    prevPermissions.filter(
                        (perm) => perm.value !== permissionId,
                    ),
                );
                toast({
                    title: "Success",
                    description: "Permission detached from role.",
                    duration: 800,
                });
            })
            .catch((error) => {
                console.error(error);
                toast({
                    title: "Error",
                    description: "Failed to detach permission.",
                    duration: 800,
                    variant: "destructive",
                });
            });
    };

    const submitPermission = (e) => {
        e.preventDefault();

        patch(route("backsite.management-access.role.update", roles.id), {
            preserveScroll: true,
            onError: (errors) => {
                console.error(errors);
                toast({
                    title: "Error",
                    description: "Something went wrong",
                    duration: 800,
                    variant: "destructive",
                });
            },
            onSuccess: () => {
                toast({
                    title: "Success",
                    description: "The Role has been updated",
                    duration: 800,
                });
            },
        });
    };

    // useeffect to update available permissions when a perms detached
    useEffect(() => {
        setAvailablePermissions(
            all_permissions.filter(
                (perm) =>
                    !permission.some((rolePerm) => rolePerm.value === perm.id),
            ),
        );
    }, [permission, all_permissions]);

    // useEffect to update user perms when a perms attached
    useEffect(() => {
        setPermission(
            roles.permission.map((permission) => ({
                value: permission.id,
                label: permission.title,
            })),
        );
    }, [roles]);

    return (
        <div className="bg-white shadow-sm sm:rounded-lg">
            <div className="p-6 text-gray-900 flex justify-between spac">
                {/* Content here */}
                <section className="max-w-lg">
                    <header>
                        <h2 className="text-lg font-medium text-gray-900">
                            Role information
                        </h2>

                        <p className="mt-1 text-sm text-gray-600">
                            Create a Role here based on what information should
                            added
                        </p>
                    </header>

                    <form
                        onSubmit={submitPermission}
                        className="mt-6 space-y-6"
                    >
                        {can("role_edit") && (
                            <div>
                                <InputLabel
                                    htmlFor="permission"
                                    value="Permission"
                                />
                                <Select
                                    name="permissionToSync"
                                    options={availablePermissions.map(
                                        (permission) => ({
                                            label: permission.title,
                                            value: permission.id,
                                        }),
                                    )}
                                    onChange={handleOnChange}
                                />
                            </div>
                        )}
                        <div className="flex items-center gap-4">
                            {can("role_edit") && (
                                <Button type="submit">Update</Button>
                            )}

                            <Link
                                href={route(
                                    "backsite.management-access.role.index",
                                )}
                            >
                                <Button variant="destructive">Cancel</Button>
                            </Link>
                        </div>
                    </form>
                </section>
                <Separator orientation="vertical" />
                <section className="w-1/2">
                    <header>
                        <h2 className="text-lg font-medium text-gray-900">
                            Permission
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                            Current permission for this role
                        </p>
                    </header>
                    {permission.length === 0 ? (
                        <p className="mt-2 text-gray-600">
                            No permissions assigned to this role.
                        </p>
                    ) : (
                        <div className="flex flex-wrap gap-2 mt-4">
                            {permission.map((permission) => (
                                <div
                                    key={permission.value}
                                    className="flex items-center text-gray-900 font-medium p-2 bg-slate-200 rounded-lg"
                                >
                                    <span>{permission.label}</span>
                                    {can("role_edit") && (
                                        <button
                                            type="button"
                                            className="ml-2 text-red-500 hover:text-red-700"
                                            onClick={() =>
                                                handleDetachPermission(
                                                    permission.value,
                                                )
                                            }
                                        >
                                            &#x2716;{" "}
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
