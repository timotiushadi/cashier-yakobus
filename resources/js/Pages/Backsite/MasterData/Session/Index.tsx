import SessionPage from "@/Components/Session/page";
import { Button } from "@/Components/ui/button";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";

export default function Index({ auth }) {
    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Session
                </h2>
            }
        >
            <Head title="Session" />

            <div className="max-w-7xl my-4 mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-4">
                    {auth.can["session_create"] && (
                        <div className="">
                            {/* Create new button */}
                            <Link
                                href={route("backsite.session.create")}
                                className=""
                            >
                                <Button>New Session</Button>
                            </Link>
                        </div>
                    )}
                    <div>
                        <SessionPage />
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
