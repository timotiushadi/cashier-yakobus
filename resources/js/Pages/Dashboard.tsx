import AsideContent from "@/Components/Dashboard/Aside/Content";
import AsideHeader from "@/Components/Dashboard/Aside/Header";
import TotalProductCard from "@/Components/Dashboard/Card/TotalProductsCard";
import TotalSupplierCard from "@/Components/Dashboard/Card/TotalSuppliersCard";
import TotalTransactionsCard from "@/Components/Dashboard/Card/TotalTransactionsCard";
import SellingBarChart from "@/Components/Dashboard/Chart/SellingBarChart";
import SellingLineChart from "@/Components/Dashboard/Chart/SellingLineChart";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { PageProps } from "@/types";
import { Head } from "@inertiajs/react";
import { useEffect } from "react";

export default function Dashboard({ auth }: PageProps) {
    const authToken = auth.token;
    // console.log(auth);
    useEffect(() => {
        if (authToken) {
            sessionStorage.setItem("authToken", authToken);
        }
    }, [authToken]);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="grid grid-cols-3 md:grid-cols-4 mx-auto mt-4 px-4 gap-4">
                <main className="col-span-3 rounded-md shadow-md">
                    {/* 3 Cards */}
                    <div className="flex flex-row justify-between gap-4 mb-4">
                        <div className="w-full shadow-md sm:rounded-lg p-2 bg-slate-200">
                            <TotalTransactionsCard />
                        </div>
                        <div className="w-full shadow-md sm:rounded-lg p-2 bg-slate-200">
                            <TotalProductCard />
                        </div>
                        <div className="w-full shadow-md sm:rounded-lg p-2 bg-slate-200">
                            <TotalSupplierCard />
                        </div>
                    </div>
                    {/* 2 Charts */}
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="w-full">
                            <div className="bg-slate-200 overflow-hidden shadow-md sm:rounded-lg p-2">
                                <SellingLineChart />
                            </div>
                        </div>
                        <div className="w-full">
                            <div className="bg-slate-200 overflow-hidden shadow-md sm:rounded-lg p-2">
                                <SellingBarChart />
                            </div>
                        </div>
                    </div>
                </main>
                <aside className="col-span-1 rounded-md shadow-md">
                    <div className="flex flex-col gap-4 p-2">
                        {/* Header */}
                        <AsideHeader />
                        {/* Content */}
                        <AsideContent />
                    </div>
                </aside>
            </div>
        </AuthenticatedLayout>
    );
}
