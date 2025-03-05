import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

export default function TotalSupplierCard({}) {
    const [loading, setLoading] = useState(true);
    const [totalSupplier, setTotalSuppliers] = useState<{
        total_supplier: number;
        new_supplier: number;
    }>({
        total_supplier: 0,
        new_supplier: 0,
    });

    const fetchTotalSupplier = async () => {
        try {
            const response = await fetch(route("api.stats.supplier-total"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const totalSupplierResponse = await response.json();
            setTotalSuppliers(totalSupplierResponse.data || []);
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
        if (totalSupplier.new_supplier === 0) {
            return "0";
        }
        const change =
            ((totalSupplier.new_supplier - totalSupplier.total_supplier) /
                totalSupplier.total_supplier) *
            100;
        return change.toFixed(2);
    };

    const percentageChange = getPercentageChange();
    const isTrendingUp = percentageChange && parseFloat(percentageChange) > 0;
    const isTrendingDown = percentageChange && parseFloat(percentageChange) < 0;

    useEffect(() => {
        fetchTotalSupplier();
    }, []);

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium">Suppliers</CardTitle>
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
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    {totalSupplier.total_supplier}
                </div>

                {isTrendingUp ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-green-500">
                            +{totalSupplier.new_supplier}
                        </span>{" "}
                        new supplier
                    </div>
                ) : isTrendingDown ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-red-500">
                            -{totalSupplier.new_supplier}
                        </span>{" "}
                        supplier removed
                    </div>
                ) : (
                    <div className="text-xs text-muted-foreground">
                        No new suppliers this month
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
