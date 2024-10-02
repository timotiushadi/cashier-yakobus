import ProductSellingTransactionPage from "@/Components/SellingTransaction/page";
import { Button } from "@/Components/ui/button";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";

export default function Index({ auth }) {
    return (
        <>
            <Authenticated
                user={auth.user}
                header={
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Selling Report
                    </h2>
                }
            >
                <Head title="Selling Report" />

                <div className="max-w-7xl my-4 mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-4">
                        <div className="flex justify-between spcace">
                            {/* Create new button */}
                            <div>
                                <Link
                                    href={route(
                                        "frontsite.selling.product.index",
                                    )}
                                    className=""
                                >
                                    <Button>Start Selling</Button>
                                </Link>
                            </div>
                            <div>
                                <Link
                                    href={route(
                                        "backsite.transaction.selling.product.print",
                                    )}
                                    className=""
                                >
                                    <Button>Tes Print</Button>
                                </Link>
                            </div>
                        </div>
                        <div>
                            <ProductSellingTransactionPage />
                        </div>
                    </div>
                </div>
            </Authenticated>
        </>
    );
}
