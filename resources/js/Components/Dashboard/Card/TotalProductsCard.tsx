import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

export default function TotalProductsCard({}) {
    const [loading, setLoading] = useState(true);
    const [totalProducts, setTotalProducts] = useState<{
        total_product: number;
        new_product: number;
    }>({
        total_product: 0,
        new_product: 0,
    });

    const fetchTotalProducts = async () => {
        try {
            const response = await fetch(route("api.stats.product-total"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const totalProductResponse = await response.json();
            setTotalProducts(totalProductResponse.data || []);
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
        if (totalProducts.new_product === 0) {
            return "0";
        }
        const change =
            ((totalProducts.new_product - totalProducts.total_product) /
                totalProducts.total_product) *
            100;
        return change.toFixed(2);
    };

    const percentageChange = getPercentageChange();
    const isTrendingUp = percentageChange && parseFloat(percentageChange) > 0;
    const isTrendingDown = percentageChange && parseFloat(percentageChange) < 0;
    const isNoChange = percentageChange && parseFloat(percentageChange) === 0;

    useEffect(() => {
        fetchTotalProducts();
    }, []);

    return loading ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
    ) : (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium">Products</CardTitle>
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
                    <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
                    <path d="M12 22V12" />
                    <polyline points="3.29 7 12 12 20.71 7" />
                    <path d="m7.5 4.27 9 5.15" />
                </svg>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    {totalProducts.total_product}
                </div>

                {isTrendingUp ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-green-500">
                            +{totalProducts.new_product}
                        </span>{" "}
                        new product
                    </div>
                ) : isTrendingDown ? (
                    <div className="text-xs text-muted-foreground">
                        <span className="text-red-500">
                            -{totalProducts.new_product}
                        </span>{" "}
                        products removed
                    </div>
                ) : (
                    <div className="text-xs text-muted-foreground">
                        No new products this month
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
