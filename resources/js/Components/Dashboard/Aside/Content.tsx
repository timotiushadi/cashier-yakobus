import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

export default function AsideContent() {
    const [loading, setLoading] = useState(true);
    const [totalTransactions, setTotalTransactions] = useState<{
        today_sales: number;
        latest_sales: any[];
    }>({
        today_sales: 0,
        latest_sales: [],
    });

    const fetchTotalSales = async () => {
        try {
            const response = await fetch(route("api.stats.latest-sales"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const latestSalesResponse = await response.json();
            setTotalTransactions(latestSalesResponse.data || []);
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: err.message || "An error occurred",
            });
        } finally {
            setLoading(false);
        }
    };

    // function to format to rupiah
    const formatToRupiah = (amount: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const handleRefreshData = () => {
        try {
            setLoading(true);
            setTimeout(function () {
                fetchTotalSales(), 500;
            });
            // fetchTotalSales();
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: err.message || "An error occurred",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTotalSales();
    }, []);

    return loading ? (
        <Skeleton className="w-full h-[20px] rounded-full" />
    ) : (
        <div className="bg-slate-200 rounded-md w-full shadow-md p-2">
            {/* Recent Sales */}
            <Card className="w-full p-2">
                <CardHeader>
                    <CardTitle className="text-lg flex justify-between gap-4">
                        Recent Sales
                        <div
                            onClick={handleRefreshData}
                            className="p-2 hover:cursor-pointer bg-slate-200 rounded-md "
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                                <path d="M21 3v5h-5" />
                            </svg>
                        </div>
                    </CardTitle>
                    <CardDescription>
                        {totalTransactions.today_sales > 0
                            ? "Showing last" +
                              totalTransactions.today_sales +
                              " transactions today"
                            : "No transactions today"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {totalTransactions.latest_sales?.map(
                        (item, index) => (
                            console.log(item.user),
                            (
                                <div
                                    className="flex flex-row gap-4 my-4 px-4 py-2 rounded-lg border shadow-md bg-slate-200 bg-opacity-50"
                                    key={index}
                                >
                                    <div className="hidden lg:flex lg:items-center">
                                        <Avatar>
                                            <AvatarImage
                                                className="bg-white rounded-full p-2"
                                                src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJsdWNpZGUgbHVjaWRlLWhhbmQtbWV0YWwiPjxwYXRoIGQ9Ik0xOCAxMi41VjEwYTIgMiAwIDAgMC0yLTJhMiAyIDAgMCAwLTIgMnYxLjQiLz48cGF0aCBkPSJNMTQgMTFWOWEyIDIgMCAxIDAtNCAwdjIiLz48cGF0aCBkPSJNMTAgMTAuNVY1YTIgMiAwIDEgMC00IDB2OSIvPjxwYXRoIGQ9Im03IDE1LTEuNzYtMS43NmEyIDIgMCAwIDAtMi44MyAyLjgybDMuNiAzLjZDNy41IDIxLjE0IDkuMiAyMiAxMiAyMmgyYTggOCAwIDAgMCA4LThWN2EyIDIgMCAxIDAtNCAwdjUiLz48L3N2Zz4="
                                            />
                                            <AvatarFallback>CN</AvatarFallback>
                                        </Avatar>
                                    </div>
                                    <div className="flex flex-col text-left w-full">
                                        <div className="text-xs flex flex-row justify-between items-center">
                                            <span className="font-bold">
                                                {item.user?.name ||
                                                    "Unknown User"}
                                            </span>
                                            <span className="text-red-500 font-semibold p-1 rounded-md ml-2 text-xs bg-red-100">
                                                {item.formatted_time}
                                            </span>
                                        </div>
                                        <div className="hidden lg:flex text-xs text-muted-foreground">
                                            {item.user?.email || "No Email"}
                                        </div>
                                        <div className="flex flex-row lg:hidden justify-between items-center">
                                            <div className="w-full md:max-w-24 lg:w-full truncate text-muted-foreground text-xs">
                                                {item.user?.email || "No Email"}
                                            </div>
                                            <div className="font-semibold">
                                                +
                                                {formatToRupiah(
                                                    item.selling_payment.amount,
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="hidden lg:flex items-center w-full flex-1 ">
                                        <div className="font-semibold w-full text-right text-xs lg:text-lg">
                                            +
                                            {formatToRupiah(
                                                item.selling_payment.amount,
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        ),
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
