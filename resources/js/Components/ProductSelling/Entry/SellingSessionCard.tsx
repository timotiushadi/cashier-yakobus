import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import { Button } from "@/Components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/Components/ui/card";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { useForm } from "@inertiajs/react";

export default function SellingSessionCard({ sessions }) {
    const { data, setData, post, errors, processing, recentlySuccessful } =
        useForm({
            selling_session: "",
        });

    const submit = (e) => {
        e.preventDefault();

        // Prepare cleaned data
        const formData = {
            selling_session: data.selling_session,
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

    return (
        <div>
            <Card>
                <CardHeader>
                    <CardTitle>Create a new Session</CardTitle>
                    <CardDescription>
                        Start a new selling by choosing any session
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="mt-6 space-y-6">
                        <div>
                            <InputLabel
                                htmlFor="selling_session"
                                value="Session"
                            />

                            <Select
                                onValueChange={(value) => {
                                    setData("selling_session", value);
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a session" />
                                </SelectTrigger>
                                <SelectContent className="overflow-y-hidden max-h-72">
                                    <SelectGroup>
                                        <SelectLabel>Session</SelectLabel>
                                        {sessions.map((session) => (
                                            <SelectItem
                                                key={session.id}
                                                value={session.id.toString()}
                                            >
                                                {session.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <InputError
                                className="mt-2"
                                // message={errors.session}
                            />
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline">Cancel</Button>
                    <Button>Create</Button>
                </CardFooter>
            </Card>
        </div>
    );
}
