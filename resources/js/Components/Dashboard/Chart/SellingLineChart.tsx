import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/Components/ui/card";
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/Components/ui/chart";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CartesianGrid, LabelList, Line, LineChart, XAxis } from "recharts";

type ApiPoint = { month: string; total: number };
type ApiResponse = {
    status: "success" | "error";
    message?: string | null;
    data: ApiPoint[] | null;
};

const MONTH_FMT = new Intl.DateTimeFormat("en-US", { month: "long" });

function lastSixMonthsFullNames(): string[] {
    const names: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        names.push(MONTH_FMT.format(d)); // e.g., "September"
    }
    return names;
}

export default function SellingLineChart({}) {
    const [totalStats, setTotalStats] = useState<
        { month: string; total: number }[]
    >([]);
    const [loading, setLoading] = useState(true);
    const [serverMessage, setServerMessage] = useState<string | null>(null);

    // const fetchTotalStats = async () => {
    //     try {
    //         const response = await fetch(route("api.stats.total"));
    //         if (!response.ok) {
    //             throw new Error("Failed to fetch statistics");
    //         }
    //         const totalStatsResponse = await response.json();
    //         setTotalStats(totalStatsResponse.data || []);
    //     } catch (err: any) {
    //         toast({
    //             variant: "destructive",
    //             title: "Error",
    //             description: err.message || "An error occurred",
    //         });
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    const fetchTotalStats = async () => {
        try {
            const response = await fetch(route("api.stats.total"));
            if (!response.ok) throw new Error("Failed to fetch statistics");

            const payload = (await response.json()) as ApiResponse;

            // Capture optional server message (e.g., "No transactions or data created in the last few months.")
            setServerMessage(payload.message ?? null);

            const raw = Array.isArray(payload.data) ? payload.data : [];

            // Normalize into a fixed 6-month window with zero filling
            const windowMonths = lastSixMonthsFullNames();
            const byMonth = new Map<string, number>(
                raw.map((p) => [
                    p.month,
                    Number.isFinite(p.total) ? p.total : 0,
                ]),
            );

            const normalized = windowMonths.map((m) => ({
                month: m,
                total: byMonth.get(m) ?? 0,
            }));

            setTotalStats(normalized);
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: err?.message || "An error occurred",
            });
            // Show an empty 6-month window rather than crashing
            const windowMonths = lastSixMonthsFullNames();
            setTotalStats(windowMonths.map((m) => ({ month: m, total: 0 })));
            setServerMessage("Unable to load data.");
        } finally {
            setLoading(false);
        }
    };

    const chartConfig = {
        month: {
            label: "Month",
            color: "#393E41",
        },
        total: {
            label: "Revenue",
            color: "#E94F37",
        },
    } satisfies ChartConfig;

    useEffect(() => {
        fetchTotalStats();
    }, []);

    // Calculate the percentage change
    // const getPercentageChange = () => {
    //     if (totalStats.length < 2) return null;

    //     const currentMonthTotal = totalStats[totalStats.length - 1].total;
    //     const previousMonthTotal = totalStats[totalStats.length - 2].total;

    //     const change =
    //         ((currentMonthTotal - previousMonthTotal) / previousMonthTotal) *
    //         100;
    //     return change.toFixed(2);
    // };

    // Percentage change from previous month to current month
    const percentageChange = useMemo(() => {
        if (totalStats.length < 2) return null;
        const current = totalStats[totalStats.length - 1].total;
        const prev = totalStats[totalStats.length - 2].total;
        if (prev === 0) return current === 0 ? 0 : null; // avoid divide-by-zero; null means "not meaningful"
        const change = ((current - prev) / prev) * 100;
        return Number.isFinite(change) ? change : null;
    }, [totalStats]);

    const isTrendingUp = percentageChange !== null && percentageChange > 0;
    const hasAnyData = useMemo(
        () => totalStats.some((p) => p.total > 0),
        [totalStats],
    );

    return loading ? (
        <Skeleton className="w-full h-48 rounded-xl" />
    ) : (
        <Card>
            <CardHeader className="px-4">
                <CardTitle className="text-xl">Revenue Chart</CardTitle>
                <CardDescription>
                    {totalStats.length > 0
                        ? `${totalStats[0].month} - ${totalStats[totalStats.length - 1].month}`
                        : "No data"}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <ChartContainer
                    className="w-full max-h-48"
                    config={chartConfig}
                >
                    <LineChart
                        accessibilityLayer
                        data={totalStats}
                        margin={{ top: 40, left: 48, right: 48 }}
                    >
                        <CartesianGrid vertical />
                        <XAxis
                            dataKey="month"
                            tickLine
                            axisLine
                            tickMargin={8}
                            tickFormatter={(value: string) => value.slice(0, 3)}
                        />
                        <ChartTooltip
                            cursor
                            content={<ChartTooltipContent indicator="line" />}
                        />
                        <Line
                            dataKey="total"
                            type="natural"
                            stroke="#E94F37"
                            strokeWidth={2}
                            activeDot={{ r: 8 }}
                            isAnimationActive={false}
                        >
                            <LabelList
                                position="top"
                                offset={12}
                                className="fill-foreground"
                                fontSize={12}
                            />
                        </Line>
                    </LineChart>
                </ChartContainer>
            </CardContent>

            <CardFooter className="flex-col items-start gap-2 text-sm px-4">
                <div className="flex gap-2 font-medium leading-none">
                    {!hasAnyData ? (
                        <span className="text-muted-foreground">
                            {serverMessage ??
                                "No transactions or data created in the last few months."}
                        </span>
                    ) : percentageChange !== null ? (
                        isTrendingUp ? (
                            <>
                                Trending up by{" "}
                                <span className="text-green-500">
                                    {percentageChange.toFixed(2)}%
                                </span>{" "}
                                this month{" "}
                                <TrendingUp className="h-4 w-4 text-green-500" />
                            </>
                        ) : (
                            <>
                                Trending down by{" "}
                                <span className="text-red-500">
                                    {Math.abs(percentageChange).toFixed(2)}%
                                </span>{" "}
                                this month{" "}
                                <TrendingDown className="h-4 w-4 text-red-500" />
                            </>
                        )
                    ) : (
                        "Not enough data to calculate a meaningful month-over-month trend"
                    )}
                </div>
                <div className="leading-none text-muted-foreground">
                    Showing revenue achieved for the last 6 months
                </div>
            </CardFooter>
        </Card>
    );
}
