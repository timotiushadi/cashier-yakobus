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
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, XAxis } from "recharts";

type MonthPoint = { month: string; this_year: number; last_year: number };
type ApiResponse = {
    status: "success" | "error";
    message?: string | null;
    data: {
        current_year: number;
        last_year: number;
        months: MonthPoint[];
    } | null;
};

const formatRupiah = (amount: number) =>
    amount.toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    });

export default function SellingYoYChart({}) {
    const [months, setMonths] = useState<MonthPoint[]>([]);
    const [currentYear, setCurrentYear] = useState<number | null>(null);
    const [lastYear, setLastYear] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [serverMessage, setServerMessage] = useState<string | null>(null);

    const fetchYoYSales = async () => {
        try {
            const response = await fetch(route("api.stats.sales-yoy"));
            if (!response.ok) throw new Error("Failed to fetch statistics");

            const payload = (await response.json()) as ApiResponse;

            setServerMessage(payload.message ?? null);
            setMonths(payload.data?.months ?? []);
            setCurrentYear(payload.data?.current_year ?? null);
            setLastYear(payload.data?.last_year ?? null);
        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: err?.message || "An error occurred",
            });
            setServerMessage("Unable to load data.");
            setMonths([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchYoYSales();
    }, []);

    const chartConfig = useMemo(
        () =>
            ({
                this_year: {
                    label: currentYear ? `${currentYear}` : "Tahun ini",
                    color: "#E94F37",
                },
                last_year: {
                    label: lastYear ? `${lastYear}` : "Tahun lalu",
                    color: "#393E41",
                },
            }) satisfies ChartConfig,
        [currentYear, lastYear],
    );

    const hasAnyData = useMemo(
        () => months.some((m) => m.this_year > 0 || m.last_year > 0),
        [months],
    );

    const totalThisYear = useMemo(
        () => months.reduce((acc, m) => acc + m.this_year, 0),
        [months],
    );
    const totalLastYear = useMemo(
        () => months.reduce((acc, m) => acc + m.last_year, 0),
        [months],
    );

    return loading ? (
        <Skeleton className="w-full h-64 rounded-xl" />
    ) : (
        <Card>
            <CardHeader className="px-4">
                <CardTitle className="text-xl">
                    Perbandingan Penjualan Tahunan
                </CardTitle>
                <CardDescription>
                    {currentYear && lastYear
                        ? `${lastYear} vs ${currentYear}, per bulan`
                        : "No data"}
                </CardDescription>
            </CardHeader>

            <CardContent>
                {hasAnyData ? (
                    <ChartContainer
                        className="w-full max-h-64"
                        config={chartConfig}
                    >
                        <BarChart accessibilityLayer data={months}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                tickMargin={10}
                                axisLine
                            />
                            <ChartTooltip
                                cursor={false}
                                content={
                                    <ChartTooltipContent
                                        formatter={(value, name) => (
                                            <div className="flex w-full items-center justify-between gap-4">
                                                <span>
                                                    {
                                                        (chartConfig as any)[
                                                            name
                                                        ]?.label
                                                    }
                                                </span>
                                                <span className="font-mono font-medium tabular-nums">
                                                    {formatRupiah(
                                                        Number(value) || 0,
                                                    )}
                                                </span>
                                            </div>
                                        )}
                                    />
                                }
                            />
                            <Legend
                                formatter={(value) =>
                                    (chartConfig as any)[value]?.label ?? value
                                }
                            />
                            <Bar
                                dataKey="last_year"
                                fill="#393E41"
                                radius={4}
                            />
                            <Bar
                                dataKey="this_year"
                                fill="#E94F37"
                                radius={4}
                            />
                        </BarChart>
                    </ChartContainer>
                ) : (
                    <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                        {serverMessage ??
                            "No sales data found for this year or last year."}
                    </div>
                )}
            </CardContent>

            <CardFooter className="flex-col items-start gap-2 text-sm px-4">
                <div className="leading-none text-muted-foreground">
                    Total {lastYear}: {formatRupiah(totalLastYear)} · Total{" "}
                    {currentYear}: {formatRupiah(totalThisYear)}
                </div>
            </CardFooter>
        </Card>
    );
}
