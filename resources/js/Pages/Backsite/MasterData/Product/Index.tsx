import ProductPage from "@/Components/Product/page";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";

export default function Index({ auth }) {
    // console.log(auth);
    return (
        <Authenticated user={auth.user}>
            <Head title="Product" />

            <div className="max-w-7xl my-4 mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-4">
                    <ProductPage auth={auth} />
                </div>
            </div>
        </Authenticated>
    );
}
