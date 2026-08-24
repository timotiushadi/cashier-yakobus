import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useMemo, useState } from "react";

type MethodRow = { payment_method: string; count: number; total: number };

const METHOD_COLORS: Record<string, string> = {
    "Transfer via BCA": "#4394E5",
    "Cash/Tunai": "#876FD4",
    QRIS: "#F5921B",
};

export default function PaymentMethodBreakdownCard({}) {
    const [loading, setLoading] = useState(true);
    const [breakdown, setBreakdown] = useState<MethodRow[]>([]);

    const fetchBreakdown = async () => {
        try {
            const response = await fetch(
                route("api.stats.payment-method-breakdown"),
            );
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const breakdownResponse = await response.json();
            setBreakdown(breakdownResponse.data || []);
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
        fetchBreakdown();
    }, []);

    const totalCount = useMemo(
        () => breakdown.reduce((acc, row) => acc + row.count, 0),
        [breakdown],
    );

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium">
                    Payment Methods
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
                    <rect width="20" height="12" x="2" y="6" rx="2" />
                    <circle cx="12" cy="12" r="2" />
                    <path d="M6 12h.01M18 12h.01" />
                </svg>
            </CardHeader>
            <CardContent>
                {totalCount === 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No transactions made this month.
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {breakdown
                            .slice()
                            .sort((a, b) => b.count - a.count)
                            .map((row) => {
                                const pct = Math.round(
                                    (row.count / totalCount) * 100,
                                );
                                const color =
                                    METHOD_COLORS[row.payment_method] ??
                                    "#9CA3AF";
                                return (
                                    <div
                                        key={row.payment_method}
                                        className="flex flex-col gap-1"
                                    >
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="flex items-center gap-1.5">
                                                <span
                                                    className="h-2 w-2 rounded-full"
                                                    style={{
                                                        backgroundColor: color,
                                                    }}
                                                />
                                                {row.payment_method}
                                            </span>
                                            <span className="text-muted-foreground">
                                                {row.count}x ({pct}%)
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full rounded-full bg-muted">
                                            <div
                                                className="h-1.5 rounded-full"
                                                style={{
                                                    width: `${pct}%`,
                                                    backgroundColor: color,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
