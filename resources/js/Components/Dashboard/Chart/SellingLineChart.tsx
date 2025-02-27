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
import { CartesianGrid, LabelList, Line, LineChart, XAxis } from "recharts";

export default function SellingLineChart({}) {
    const [totalStats, setTotalStats] = useState<
        { month: string; total: number }[]
    >([]);
    const [loading, setLoading] = useState(true);

    const fetchTotalStats = async () => {
        try {
            const response = await fetch(route("api.stats.total"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const totalStatsResponse = await response.json();
            console.log("Total:", totalStatsResponse);
            setTotalStats(totalStatsResponse.data || []);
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
    const getPercentageChange = () => {
        if (totalStats.length < 2) return null;

        const currentMonthTotal = totalStats[totalStats.length - 1].total;
        const previousMonthTotal = totalStats[totalStats.length - 2].total;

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
                <CardTitle className="text-xl">Revenue Chart</CardTitle>
                <CardDescription>
                    {totalStats[0].month} -{" "}
                    {totalStats[totalStats.length - 1].month}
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
                        margin={{
                            top: 40,
                            left: 48,
                            right: 48,
                        }}
                    >
                        <CartesianGrid vertical={true} />
                        <XAxis
                            dataKey="month"
                            tickLine={true}
                            axisLine={true}
                            tickMargin={8}
                            tickFormatter={(value) => value.slice(0, 3)}
                        />
                        <ChartTooltip
                            cursor={true}
                            content={<ChartTooltipContent indicator="line" />}
                        />
                        <Line
                            dataKey="total"
                            type="natural"
                            stroke="#E94F37"
                            strokeWidth={2}
                            activeDot={{
                                r: 8,
                            }}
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
                    Showing revenue achieved for the last 6 months
                </div>
            </CardFooter>
        </Card>
    );
}
