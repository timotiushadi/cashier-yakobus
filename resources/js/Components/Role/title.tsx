import { toast } from "@/hooks/use-toast";
import { Link, useForm } from "@inertiajs/react";
import InputLabel from "../InputLabel";
import TextInput from "../TextInput";
import { Button } from "../ui/button";

export default function EditTitle({ roles }) {
    const { data, setData, patch, errors, reset } = useForm({
        title: roles.title,
    });

    const submit = (e) => {
        e.preventDefault();

        const formData = {
            title: data.title,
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
                reset();
            },
        });
    };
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

                    <form onSubmit={submit} className="mt-6 space-y-6">
                        <div>
                            <InputLabel htmlFor="title" value="Title" />

                            <TextInput
                                id="title"
                                className="mt-1 block w-full"
                                onChange={(e) =>
                                    setData("title", e.target.value)
                                }
                                value={data.title}
                                required
                                isFocused
                                autoComplete="title"
                            />
                        </div>
                        <div className="flex items-center gap-4">
                            <Button type="submit">Update</Button>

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
            </div>
        </div>
    );
}
