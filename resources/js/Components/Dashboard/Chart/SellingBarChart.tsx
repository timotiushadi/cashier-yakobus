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
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

type APIMonthItem = { payment_method: string; count: number };
type APIResponse = {
    status: "success" | "error";
    message?: string | null;
    data: Record<string, APIMonthItem[]> | null; // { "September": [{payment_method, count}, ...], ... }
};

const MONTH_FMT = new Intl.DateTimeFormat("en-US", { month: "long" });

function lastSixMonthsFullNames(): string[] {
    const names: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        names.push(MONTH_FMT.format(d)); // "September"
    }
    return names;
}

export default function SellingBarChart({}) {
    const [paymentStatsRaw, setPaymentStatsRaw] = useState<
        Record<string, APIMonthItem[]>
    >({});
    const [loading, setLoading] = useState(true);
    const [serverMessage, setServerMessage] = useState<string | null>(null);

    // Keep these labels exactly as your API returns / your UI expects.
    const chartConfig = {
        "Transfer via BCA": { label: "Transfer via BCA", color: "#4394E5" },
        "Cash/Tunai": { label: "Cash/Tunai", color: "#876FD4" },
        QRIS: { label: "QRIS", color: "#F5921B" },
    } satisfies ChartConfig;

    const methodKeys = useMemo(() => Object.keys(chartConfig), [chartConfig]);

    const fetchTotalQrStats = async () => {
        try {
            const res = await fetch(route("api.stats.qr-total"));
            if (!res.ok) throw new Error("Failed to fetch QR statistics");
            const payload = (await res.json()) as APIResponse;

            setServerMessage(payload.message ?? null);
            setPaymentStatsRaw(payload.data ?? {});
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: err?.message || "An error occurred",
            });
            setServerMessage("Unable to load data.");
            setPaymentStatsRaw({});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTotalQrStats();
    }, []);

    // Normalize into a fixed 6-month window and zero-fill missing methods
    const chartData = useMemo(() => {
        const windowMonths = lastSixMonthsFullNames();

        return windowMonths.map((monthName) => {
            const monthArray = paymentStatsRaw[monthName] ?? [];
            const row: Record<string, number | string> = { date: monthName };

            // start at zero for each known method, then apply actual counts
            methodKeys.forEach((k) => (row[k] = 0));
            monthArray.forEach((item) => {
                if (methodKeys.includes(item.payment_method)) {
                    row[item.payment_method] = item.count ?? 0;
                } else {
                    // unseen method? You could add a dynamic series if you want:
                    // row[item.payment_method] = item.count ?? 0;
                    // but we'll ignore to keep legend/bars static with chartConfig
                }
            });

            return row;
        });
    }, [paymentStatsRaw, methodKeys]);

    // Trend calc: sum of all methods this month vs previous month
    const percentageChange = useMemo(() => {
        if (chartData.length < 2) return null;
        const last = chartData[chartData.length - 1];
        const prev = chartData[chartData.length - 2];

        const sum = (row: any) =>
            methodKeys.reduce((acc, k) => acc + (Number(row[k]) || 0), 0);
        const current = sum(last);
        const previous = sum(prev);
        if (previous === 0) return current === 0 ? 0 : null; // not meaningful to compute %
        const change = ((current - previous) / previous) * 100;
        return Number.isFinite(change) ? change : null;
    }, [chartData, methodKeys]);

    const isTrendingUp = percentageChange !== null && percentageChange > 0;
    const hasAnyData = useMemo(
        () =>
            chartData.some((row: any) =>
                methodKeys.some((k) => (Number(row[k]) || 0) > 0),
            ),
        [chartData, methodKeys],
    );

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="px-4">
                <CardTitle className="text-xl">Payment Method Chart</CardTitle>
                <CardDescription>
                    {chartData.length > 0
                        ? `${chartData[0].date as string} - ${chartData[chartData.length - 1].date as string}`
                        : "No data"}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <ChartContainer
                    className="w-full max-h-48"
                    config={chartConfig}
                >
                    <BarChart accessibilityLayer data={chartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            tickMargin={10}
                            axisLine
                        />

                        <ChartTooltip
                            cursor={false}
                            defaultIndex={1}
                            content={
                                <ChartTooltipContent
                                    className="w-[180px]"
                                    formatter={(value, name, item, index) => {
                                        const payload = (item?.payload ??
                                            {}) as Record<string, number>;
                                        const total = methodKeys.reduce(
                                            (acc, k) =>
                                                acc + (Number(payload[k]) || 0),
                                            0,
                                        );
                                        const isLastItem =
                                            index === methodKeys.length - 1;

                                        return (
                                            <>
                                                <div
                                                    className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                                                    style={{
                                                        backgroundColor: (
                                                            chartConfig as any
                                                        )[name]?.color,
                                                    }}
                                                />
                                                {(chartConfig as any)[name]
                                                    ?.label || (name as string)}
                                                <div className="ml-auto flex items-baseline gap-0.5 font-mono font-medium tabular-nums text-foreground">
                                                    {value ?? 0}
                                                    <span className="font-normal text-muted-foreground">
                                                        times
                                                    </span>
                                                </div>
                                                {isLastItem && (
                                                    <div className="mt-1.5 flex basis-full items-center border-t pt-1.5 text-xs font-medium text-foreground">
                                                        Total
                                                        <div className="ml-auto flex items-baseline gap-0.5 font-mono font-medium tabular-nums text-foreground">
                                                            {total}
                                                            <span className="font-normal text-muted-foreground">
                                                                times
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        );
                                    }}
                                />
                            }
                        />

                        {/* Static bars for known methods to keep colors/legend stable */}
                        <Bar dataKey="Transfer via BCA" fill="#4394E5" />
                        <Bar dataKey="Cash/Tunai" fill="#876FD4" />
                        <Bar dataKey="QRIS" fill="#F5921B" />
                    </BarChart>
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
                    Showing payment method used last 6 months
                </div>
            </CardFooter>
        </Card>
    );
}
