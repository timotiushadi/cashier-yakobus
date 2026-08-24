import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

type BreakdownRow = {
    session_id: number;
    session_name: string;
    user_id: number;
    user_name: string;
    transaction_count: number;
    total_amount: number;
};

const formatRupiah = (amount: number) =>
    amount.toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    });

export default function TodaySalesByUserSessionCard({}) {
    const [loading, setLoading] = useState(true);
    const [totalSalesToday, setTotalSalesToday] = useState(0);
    const [totalTransactionsToday, setTotalTransactionsToday] = useState(0);
    const [breakdown, setBreakdown] = useState<BreakdownRow[]>([]);

    const fetchTodaySales = async () => {
        try {
            const response = await fetch(
                route("api.stats.today-sales-breakdown"),
            );
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const data = await response.json();
            setTotalSalesToday(data.data?.total_sales_today || 0);
            setTotalTransactionsToday(data.data?.total_transactions_today || 0);
            setBreakdown(data.data?.breakdown || []);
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
        fetchTodaySales();
    }, []);

    return loading ? (
        <Skeleton className="w-full h-48 rounded-xl" />
    ) : (
        <Card>
            <CardHeader>
                <CardTitle className="text-sm font-medium">
                    Penjualan Hari Ini per Kasir & Sesi
                </CardTitle>
                <div className="flex items-baseline justify-between pt-1">
                    <span className="text-2xl font-bold">
                        {formatRupiah(totalSalesToday)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {totalTransactionsToday} transaksi
                    </span>
                </div>
            </CardHeader>
            <CardContent>
                {breakdown.length === 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No transactions have been made today.
                    </div>
                ) : (
                    <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                        {breakdown.map((row) => (
                            <div
                                key={`${row.session_id}-${row.user_id}`}
                                className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm"
                            >
                                <div className="min-w-0">
                                    <div className="font-medium truncate">
                                        {row.user_name}
                                    </div>
                                    <div className="text-xs text-muted-foreground truncate">
                                        {row.session_name} ·{" "}
                                        {row.transaction_count} transaksi
                                    </div>
                                </div>
                                <div className="font-semibold shrink-0">
                                    {formatRupiah(row.total_amount)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
