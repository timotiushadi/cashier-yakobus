import InSupplierProductTransaction from "@/Components/InSupplierProductTransaction/page";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";

export default function Index({ auth }) {
    return (
        <>
            <Authenticated
                user={auth.user}
                header={
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        In Product Report
                    </h2>
                }
            >
                <Head title="Selling Report" />

                <div className="max-w-7xl my-4 mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-4">
                        <div>
                            <InSupplierProductTransaction />
                        </div>
                    </div>
                </div>
            </Authenticated>
        </>
    );
}
