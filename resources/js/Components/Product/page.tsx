import usePermission from "@/hooks/use-permission";
import React, { useEffect, useState } from "react";
import { Product, columns, toggleSelling } from "./columns";
import { DataTable } from "./data-table";
interface ProductPageProps {
    auth: {
        user: {
            id: number;
            name: string;
            // Add any other user properties you need
        };
        can: {
            [permission: string]: boolean;
        };
    };
}

const ProductPage: React.FC<ProductPageProps> = ({ auth }) => {
    const { can } = usePermission();
    const [data, setData] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            const response = await fetch(route("api.product.list"));
            if (!response.ok) {
                throw new Error("Failed to fetch products");
            }
            const products = await response.json();
            setData(products);
            console.log(products);
        } catch (err: any) {
            setError(err.message || "An error occurred");
        } finally {
            // add 3 seconds delay
            setTimeout(() => setLoading(false), 300);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="mx-auto py-4">
                <div className="flex flex-col space-y-4 items-center">
                    <span className="text-muted-foreground">Loading . . .</span>
                </div>
            </div>
        );
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div className="mx-auto py-4">
            <DataTable
                columns={columns(setData, can)}
                data={data}
                onRefresh={fetchData}
                onRowClick={
                    can("product_update")
                        ? (product) => toggleSelling(product, setData)
                        : undefined
                }
            />
        </div>
    );
};

export default ProductPage;
