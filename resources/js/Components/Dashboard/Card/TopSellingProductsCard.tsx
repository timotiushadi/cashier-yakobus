import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

type ProductRow = {
    product_id: number;
    product_name: string;
    total_quantity: number;
};

export default function TopSellingProductsCard({}) {
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState<ProductRow[]>([]);

    const fetchTopProducts = async () => {
        try {
            const response = await fetch(route("api.stats.top-products"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const productsResponse = await response.json();
            setProducts(productsResponse.data || []);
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
        fetchTopProducts();
    }, []);

    const maxQuantity = Math.max(1, ...products.map((p) => p.total_quantity));

    return loading ? (
        <Skeleton className="w-full h-48 rounded-xl" />
    ) : (
        <Card>
            <CardHeader>
                <CardTitle className="text-sm font-medium">
                    Produk Terlaris (Bulan Ini)
                </CardTitle>
            </CardHeader>
            <CardContent>
                {products.length === 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No products sold this month.
                    </div>
                ) : (
                    <ol className="flex flex-col gap-3">
                        {products.map((product, index) => (
                            <li
                                key={product.product_id}
                                className="flex items-center gap-3"
                            >
                                <span className="text-xs font-mono text-muted-foreground w-4 shrink-0">
                                    {index + 1}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="truncate">
                                            {product.product_name}
                                        </span>
                                        <span className="text-muted-foreground shrink-0 ml-2">
                                            {product.total_quantity} unit
                                        </span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-muted mt-1">
                                        <div
                                            className="h-1.5 rounded-full bg-primary"
                                            style={{
                                                width: `${(product.total_quantity / maxQuantity) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ol>
                )}
            </CardContent>
        </Card>
    );
}
