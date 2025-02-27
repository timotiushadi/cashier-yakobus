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
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

export default function SellingBarChart({}) {
    const [paymentStats, setPaymentStats] = useState<
        Record<string, { payment_method: string; count: number }[]>
    >({});
    const [loading, setLoading] = useState(true);

    const fetchTotalQrStats = async () => {
        try {
            const response = await fetch(route("api.stats.qr-total"));
            if (!response.ok) {
                throw new Error("Failed to fetch QR statistics");
            }
            const qrStatsResponse = await response.json();
            console.log("QR:", qrStatsResponse);
            setPaymentStats(qrStatsResponse.data || {});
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
        fetchTotalQrStats();
    }, []);

    // Transform the data into the required format
    const transformData = (
        data: Record<string, { payment_method: string; count: number }[]>,
    ) => {
        const chartData = Object.keys(data).map((month) => {
            const monthData = data[month];
            const transformedData: any = { date: month };

            monthData.forEach((item) => {
                transformedData[item.payment_method] = item.count;
            });

            return transformedData;
        });

        return chartData;
    };

    const chartData = transformData(paymentStats);

    console.log(chartData);

    const chartConfig = {
        "Transfer via BCA": {
            label: "Transfer via BCA",
            color: "#4394E5",
        },
        "Cash/Tunai": {
            label: "Cash/Tunai",
            color: "#876FD4",
        },
        QRIS: {
            label: "QRIS",
            color: "#F5921B",
        },
    } satisfies ChartConfig;

    // Calculate the percentage change
    const getPercentageChange = () => {
        const months = Object.keys(paymentStats);
        if (months.length < 2) return null;

        const currentMonth = months[months.length - 1];
        const previousMonth = months[months.length - 2];

        const currentMonthTotal = paymentStats[currentMonth].reduce(
            (acc, item) => acc + item.count,
            0,
        );
        const previousMonthTotal = paymentStats[previousMonth].reduce(
            (acc, item) => acc + item.count,
            0,
        );

        const change =
            ((currentMonthTotal - previousMonthTotal) / previousMonthTotal) *
            100;
        return change.toFixed(2);
    };

    const percentageChange = getPercentageChange();
    const isTrendingUp = percentageChange && parseFloat(percentageChange) > 0;

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="px-4">
                <CardTitle className="text-xl">Payment Method Chart</CardTitle>
                <CardDescription>
                    {Object.keys(paymentStats)[0]} -{" "}
                    {
                        Object.keys(paymentStats)[
                            Object.keys(paymentStats).length - 1
                        ]
                    }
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
                            axisLine={true}
                        />

                        <ChartTooltip
                            content={
                                <ChartTooltipContent
                                    className="w-[180px]"
                                    formatter={(value, name, item, index) => {
                                        const total =
                                            item.payload["Transfer via BCA"] +
                                            item.payload["Cash/Tunai"] +
                                            item.payload["QRIS"];
                                        const isLastItem =
                                            index ===
                                            Object.keys(chartConfig).length - 1;
                                        return (
                                            <>
                                                <div
                                                    className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                                                    style={{
                                                        backgroundColor:
                                                            chartConfig[
                                                                name as keyof typeof chartConfig
                                                            ]?.color,
                                                    }}
                                                />
                                                {chartConfig[
                                                    name as keyof typeof chartConfig
                                                ]?.label || name}
                                                <div className="ml-auto flex items-baseline gap-0.5 font-mono font-medium tabular-nums text-foreground">
                                                    {value}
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
                            cursor={false}
                            defaultIndex={1}
                        />
                        <Bar dataKey="Transfer via BCA" fill="#4394E5" />
                        <Bar dataKey="Cash/Tunai" fill="#876FD4" />
                        <Bar dataKey="QRIS" fill="#F5921B" />
                    </BarChart>
                </ChartContainer>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-sm px-4">
                <div className="flex gap-2 font-medium leading-none">
                    {percentageChange !== null ? (
                        <>
                            {isTrendingUp ? (
                                <>
                                    Trending up by{" "}
                                    <span className="text-green-500">
                                        {percentageChange}%
                                    </span>{" "}
                                    this month{" "}
                                    <TrendingUp className="h-4 w-4 text-green-500" />
                                </>
                            ) : (
                                <>
                                    Trending down by{" "}
                                    <span className="text-red-500">
                                        {percentageChange}%
                                    </span>{" "}
                                    this month{" "}
                                    <TrendingDown className="h-4 w-4 text-red-500" />
                                </>
                            )}
                        </>
                    ) : (
                        "No data available for trend calculation"
                    )}
                </div>
                <div className="leading-none text-muted-foreground">
                    Showing payment method used last 6 months
                </div>
            </CardFooter>
        </Card>
    );
}
