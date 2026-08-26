import { Button } from "@/Components/ui/button";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";

export default function Forbidden({ auth, message }) {
    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Akses Ditolak
                </h2>
            }
        >
            <Head title="403 - Akses Ditolak" />

            <div className="my-4 mx-auto px-4">
                <div className="bg-white overflow-hidden shadow-sm rounded-lg p-8 text-center">
                    <p className="text-6xl font-bold text-gray-300">403</p>
                    <p className="mt-4 text-gray-700">
                        {message ||
                            "Anda tidak memiliki izin untuk mengakses halaman ini."}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                        Hubungi admin jika Anda merasa ini seharusnya bisa
                        diakses.
                    </p>
                    <Link href={route("dashboard")} className="inline-block mt-6">
                        <Button>Kembali ke Dashboard</Button>
                    </Link>
                </div>
            </div>
        </Authenticated>
    );
}
