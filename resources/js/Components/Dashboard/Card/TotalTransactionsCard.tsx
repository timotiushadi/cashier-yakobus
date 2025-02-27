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
            console.log("Transactions:", totalTransactionsResponse.data);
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

    // count the percentage change
    const getPercentageChange = () => {
        const change =
            ((totalTransactions.this_month - totalTransactions.last_month) /
                totalTransactions.last_month) *
            100;
        return change.toFixed(2);
    };

    const percentageChange = getPercentageChange();
    const isTrendingUp = percentageChange && parseFloat(percentageChange) > 0;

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
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    className="h-4 w-4 text-muted-foreground"
                >
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    {totalTransactions.last_month +
                        totalTransactions.this_month}
                </div>

                {isTrendingUp ? (
                    <p className="text-xs text-muted-foreground">
                        +{percentageChange}% from last month (
                        {totalTransactions.last_month})
                    </p>
                ) : (
                    <p className="text-xs text-muted-foreground">
                        -{percentageChange}% from last month (
                        {totalTransactions.last_month})
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
