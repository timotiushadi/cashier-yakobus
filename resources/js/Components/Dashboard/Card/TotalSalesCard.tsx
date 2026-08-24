import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

const formatRupiah = (amount: number) =>
    amount.toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    });

export default function TotalSalesCard({}) {
    const [loading, setLoading] = useState(true);
    const [totalSales, setTotalSales] = useState<{
        last_month: number;
        this_month: number;
    }>({
        last_month: 0,
        this_month: 0,
    });

    const fetchTotalSales = async () => {
        try {
            const response = await fetch(route("api.stats.sales-total"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const totalSalesResponse = await response.json();
            setTotalSales(totalSalesResponse.data || []);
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

    // count the percentage change - undefined (not zero) when last_month is 0,
    // since dividing by it would produce a bogus Infinity% reading.
    const getPercentageChange = () => {
        if (totalSales.last_month === 0) {
            return null;
        }
        const change =
            ((totalSales.this_month - totalSales.last_month) /
                totalSales.last_month) *
            100;
        return change.toFixed(2);
    };

    const percentageChange = getPercentageChange();
    const hasNoComparison = percentageChange === null;
    const isTrendingUp =
        percentageChange !== null && parseFloat(percentageChange) > 0;
    const isTrendingDown =
        percentageChange !== null && parseFloat(percentageChange) < 0;

    useEffect(() => {
        fetchTotalSales();
    }, []);

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium">Sales</CardTitle>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M12 2v20" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    {formatRupiah(totalSales.this_month)}
                </div>

                {isTrendingUp ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-green-500">
                            +{percentageChange}%
                        </span>{" "}
                        from last month ({formatRupiah(totalSales.last_month)})
                    </div>
                ) : isTrendingDown ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-red-500">
                            {percentageChange}%
                        </span>{" "}
                        from last month ({formatRupiah(totalSales.last_month)})
                    </div>
                ) : hasNoComparison && totalSales.this_month > 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No sales last month to compare against.
                    </div>
                ) : totalSales.this_month === 0 &&
                  totalSales.last_month === 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No sales have been made.
                    </div>
                ) : (
                    <div className="text-xs text-muted-foreground">
                        No change from last month.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
