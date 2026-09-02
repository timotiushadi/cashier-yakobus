import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

type SupplierRow = {
    supplier_id: number;
    supplier_name: string;
    estimated_value: number;
};

const formatRupiah = (amount: number) =>
    amount.toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    });

export default function TopSuppliersBySalesCard({}) {
    const [loading, setLoading] = useState(true);
    const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);

    const fetchTopSuppliers = async () => {
        try {
            const response = await fetch(route("api.stats.top-suppliers"));
            if (!response.ok) {
                throw new Error("Failed to fetch statistics");
            }
            const suppliersResponse = await response.json();
            setSuppliers(suppliersResponse.data || []);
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
        fetchTopSuppliers();
    }, []);

    const maxValue = Math.max(1, ...suppliers.map((s) => s.estimated_value));

    return loading ? (
        <Skeleton className="w-full h-48 rounded-xl" />
    ) : (
        <Card>
            <CardHeader>
                <CardTitle className="text-sm font-medium">
                    Top 10 Vendor (Bulan Ini)
                </CardTitle>
                {/* Was "estimasi berdasarkan harga jual saat ini" — a warning
                    that stopped being true once issue #99 moved the query onto
                    the price recorded at checkout. Leaving it would have told
                    the reader to distrust a figure that is now exact. */}
                <p className="text-xs text-muted-foreground">
                    Dihitung dari harga yang berlaku saat transaksi terjadi.
                </p>
            </CardHeader>
            <CardContent>
                {suppliers.length === 0 ? (
                    <div className="text-xs text-muted-foreground">
                        No sales attributable to any supplier this month.
                    </div>
                ) : (
                    <ol className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                        {suppliers.map((supplier, index) => (
                            <li
                                key={supplier.supplier_id}
                                className="flex items-center gap-3"
                            >
                                <span className="text-xs font-mono text-muted-foreground w-4 shrink-0">
                                    {index + 1}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="truncate">
                                            {supplier.supplier_name}
                                        </span>
                                        <span className="text-muted-foreground shrink-0 ml-2">
                                            {formatRupiah(
                                                supplier.estimated_value,
                                            )}
                                        </span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-muted mt-1">
                                        <div
                                            className="h-1.5 rounded-full bg-primary"
                                            style={{
                                                width: `${(supplier.estimated_value / maxValue) * 100}%`,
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
