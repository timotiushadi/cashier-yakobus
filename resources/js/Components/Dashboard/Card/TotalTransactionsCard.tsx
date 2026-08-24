import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

export default function TotalTransactionsCard({}) {
    const [loading, setLoading] = useState(true);
    const [totalTransactions, setTotalTransactions] = useState<{
        last_month: number;
        this_month: number;
    }>({
        last_month: 0,
        this_month: 0,
    });

    const fetchTotalTransactions = async () => {
        try {
            const response = await fetch(route("api.stats.all"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const totalTransactionsResponse = await response.json();
            setTotalTransactions(totalTransactionsResponse.data || []);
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
        if (totalTransactions.last_month === 0) {
            return null;
        }
        const change =
            ((totalTransactions.this_month - totalTransactions.last_month) /
                totalTransactions.last_month) *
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
        fetchTotalTransactions();
    }, []);

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium">
                    Transactions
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
                    className=""
                >
                    <line x1="12" x2="12" y1="2" y2="22" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    {totalTransactions.this_month}
                </div>

                {isTrendingUp ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-green-500">
                            +{percentageChange}%
                        </span>{" "}
                        from last month ({totalTransactions.last_month})
                    </div>
                ) : isTrendingDown ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-red-500">
                            {percentageChange}%
                        </span>{" "}
                        from last month ({totalTransactions.last_month})
                    </div>
                ) : hasNoComparison && totalTransactions.this_month > 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No transactions last month to compare against.
                    </div>
                ) : totalTransactions.this_month === 0 &&
                  totalTransactions.last_month === 0 ? (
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
