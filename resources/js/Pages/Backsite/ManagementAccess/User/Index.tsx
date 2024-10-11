import { Button } from "@/Components/ui/button";
import UserPage from "@/Components/User/page";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";

export default function Index({ auth }) {
    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    User
                </h2>
            }
        >
            <Head title="User" />
            <div className="max-w-7xl my-4 mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-4">
                    <div>
                        <Link
                            href={route(
                                "backsite.management-access.user.create",
                            )}
                        >
                            <Button>New User</Button>
                        </Link>
                    </div>
                    <div>
                        <UserPage />
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
