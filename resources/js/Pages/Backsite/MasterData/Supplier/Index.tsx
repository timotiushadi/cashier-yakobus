import SupplierPage from "@/Components/Supplier/page";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";

export default function Index({ auth }) {
    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Supplier
                </h2>
            }
        >
            <Head title="Supplier" />
            <div className="  my-4 mx-auto px-4">
                <div className="bg-white overflow-hidden shadow-sm rounded-lg p-4">
                    <div>
                        <SupplierPage />
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
