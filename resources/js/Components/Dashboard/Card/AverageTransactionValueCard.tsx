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

export default function AverageTransactionValueCard({}) {
    const [loading, setLoading] = useState(true);
    const [avgValue, setAvgValue] = useState<{
        last_month: number;
        this_month: number;
    }>({
        last_month: 0,
        this_month: 0,
    });

    const fetchAvgTransactionValue = async () => {
        try {
            const response = await fetch(
                route("api.stats.avg-transaction-value"),
            );
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const avgValueResponse = await response.json();
            setAvgValue(avgValueResponse.data || []);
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
        if (avgValue.last_month === 0) {
            return null;
        }
        const change =
            ((avgValue.this_month - avgValue.last_month) /
                avgValue.last_month) *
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
        fetchAvgTransactionValue();
    }, []);

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium">
                    Avg. Transaction
                </CardTitle>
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
                    <rect width="20" height="14" x="2" y="5" rx="2" />
                    <line x1="2" x2="22" y1="10" y2="10" />
                </svg>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    {formatRupiah(avgValue.this_month)}
                </div>

                {isTrendingUp ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-green-500">
                            +{percentageChange}%
                        </span>{" "}
                        from last month ({formatRupiah(avgValue.last_month)})
                    </div>
                ) : isTrendingDown ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-red-500">
                            {percentageChange}%
                        </span>{" "}
                        from last month ({formatRupiah(avgValue.last_month)})
                    </div>
                ) : hasNoComparison && avgValue.this_month > 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No transactions last month to compare against.
                    </div>
                ) : avgValue.this_month === 0 && avgValue.last_month === 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No transactions have been made.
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
