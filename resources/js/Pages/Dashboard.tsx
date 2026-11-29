import AsideContent from "@/Components/Dashboard/Aside/Content";
import AsideHeader from "@/Components/Dashboard/Aside/Header";
import AverageTransactionValueCard from "@/Components/Dashboard/Card/AverageTransactionValueCard";
import PaymentMethodBreakdownCard from "@/Components/Dashboard/Card/PaymentMethodBreakdownCard";
import TodaySalesByUserSessionCard from "@/Components/Dashboard/Card/TodaySalesByUserSessionCard";
import TopSellingProductsCard from "@/Components/Dashboard/Card/TopSellingProductsCard";
import TopSuppliersBySalesCard from "@/Components/Dashboard/Card/TopSuppliersBySalesCard";
import TotalProductCard from "@/Components/Dashboard/Card/TotalProductsCard";
import TotalSalesCard from "@/Components/Dashboard/Card/TotalSalesCard";
import TotalSupplierCard from "@/Components/Dashboard/Card/TotalSuppliersCard";
import TotalTransactionsCard from "@/Components/Dashboard/Card/TotalTransactionsCard";
import SellingBarChart from "@/Components/Dashboard/Chart/SellingBarChart";
import SellingLineChart from "@/Components/Dashboard/Chart/SellingLineChart";
import SellingYoYChart from "@/Components/Dashboard/Chart/SellingYoYChart";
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
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Dashboard
                    </h2>
                    <a
                        href={route("prototype.dashboard")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
                    >
                        <span>Lihat Prototipe UI V2</span>
                    </a>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="grid grid-cols-3 md:grid-cols-4 mx-auto mt-4 px-4 gap-4">
                <main className="col-span-3 md:col-span-3 rounded-md shadow-md">
                    {/* 4 Cards */}
                    <div className="flex flex-row justify-between gap-4 mb-4 overflow-x-auto text-nowrap">
                        <div className="w-full shadow-md sm:rounded-lg p-2 bg-slate-200">
                            <TotalSalesCard />
                        </div>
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
                    {/* 2 Extra Stat Cards */}
                    <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                        <div className="w-full shadow-md sm:rounded-lg p-2 bg-slate-200">
                            <AverageTransactionValueCard />
                        </div>
                        <div className="w-full shadow-md sm:rounded-lg p-2 bg-slate-200">
                            <PaymentMethodBreakdownCard />
                        </div>
                    </div>
                    {/* Today's Sales by User & Session */}
                    <div className="flex flex-col gap-4 mb-4">
                        <div className="w-full shadow-md sm:rounded-lg p-2 bg-slate-200">
                            <TodaySalesByUserSessionCard />
                        </div>
                    </div>
                    {/* 2 Charts */}
                    <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                        <div className="w-full bg-slate-200 overflow-hidden shadow-md sm:rounded-lg p-2">
                            <SellingLineChart />
                        </div>
                        <div className="w-full bg-slate-200 overflow-hidden shadow-md sm:rounded-lg p-2">
                            <SellingBarChart />
                        </div>
                    </div>
                    {/* Year-over-Year Chart */}
                    <div className="flex flex-col gap-4 mb-4">
                        <div className="w-full bg-slate-200 overflow-hidden shadow-md sm:rounded-lg p-2">
                            <SellingYoYChart />
                        </div>
                    </div>
                    {/* Top Products & Top Suppliers */}
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="w-full bg-slate-200 overflow-hidden shadow-md sm:rounded-lg p-2">
                            <TopSellingProductsCard />
                        </div>
                        <div className="w-full bg-slate-200 overflow-hidden shadow-md sm:rounded-lg p-2">
                            <TopSuppliersBySalesCard />
                        </div>
                    </div>
                </main>
                <aside className="col-span-3 md:col-span-1 md:row-span-2 rounded-md shadow-md">
                    <div className="flex flex-col gap-4">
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
