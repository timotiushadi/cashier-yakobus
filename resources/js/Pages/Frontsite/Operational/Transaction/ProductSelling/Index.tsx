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
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import sessions from "@/Data/Json/Session.json";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, useForm } from "@inertiajs/react";

export default function Index({ auth }) {
    const { data, setData, get, errors, processing } = useForm({
        session_id: "",
    });

    const submit = (e) => {
        e.preventDefault();

        // console.log("Sending data: ", formData);

        get(
            route("frontsite.selling.product.index", {
                session_id: data.session_id,
            }),
            {
                preserveScroll: true,
                onProgress: () => {
                    console.log(data.session_id);
                },
                onError: (errors) => {
                    console.error(errors);
                    console.log(data.session_id);
                },
            },
        );
    };

    return (
        <Authenticated user={auth.user}>
            <Head title="Product Selling" />
            <div className="flex justify-center">
                <div>
                    {/* Session to start */}
                    <div className="bg-white rounded-lg p-4 shadow-md">
                        <Card className="w-[350px]">
                            <form onSubmit={submit}>
                                <CardHeader>
                                    <CardTitle>Choose session!</CardTitle>
                                    <CardDescription>
                                        Choose a session to start selling
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid w-full items-center gap-4">
                                        <div className="flex flex-col space-y-1.5">
                                            <InputLabel htmlFor="session">
                                                Session
                                            </InputLabel>
                                            <Select
                                                onValueChange={(value) => {
                                                    setData(
                                                        "session_id",
                                                        value,
                                                    );
                                                }}
                                            >
                                                <SelectTrigger id="session">
                                                    <SelectValue placeholder="Select" />
                                                </SelectTrigger>
                                                <SelectContent position="popper">
                                                    {sessions.map((session) => (
                                                        <SelectItem
                                                            key={session.name}
                                                            value={session.id.toString()}
                                                        >
                                                            {session.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-end">
                                    <Button type="submit" disabled={processing}>
                                        {processing ? "Starting..." : "Start!"}
                                    </Button>
                                </CardFooter>
                            </form>
                        </Card>
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
