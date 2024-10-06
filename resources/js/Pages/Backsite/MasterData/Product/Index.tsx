import ProductPage from "@/Components/Product/page";
import { Button } from "@/Components/ui/button";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";

export default function Index({ auth }) {
    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Product
                </h2>
            }
        >
            <Head title="Product" />

            <div className="max-w-7xl my-4 mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-4">
                    {/* check if has permission */}
                    {auth.can["product_create"] && (
                        <div className="">
                            {/* Create new button */}
                            <Link
                                href={route("backsite.product.create")}
                                className=""
                            >
                                <Button>New Product</Button>
                            </Link>
                        </div>
                    )}
                    <div>
                        <ProductPage />
                    </div>
                </div>
            </div>
        </Authenticated>
    );
}
