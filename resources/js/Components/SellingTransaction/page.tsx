import React, { useEffect, useState } from "react";
import { ProductSellingTransaction, columns } from "./columns";
import { DataTable } from "./data-table";

const ProductSellingTransactionPage: React.FC = () => {
    const [data, setData] = useState<ProductSellingTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(route("api.selling.list"));
                if (!response.ok) {
                    throw new Error("Failed to fetch selling transaction list");
                }
                const selling_transaction = await response.json();
                // console.log(selling_transaction);
                setData(selling_transaction);
            } catch (err: any) {
                setError(err.message || "An error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="container mx-auto py-4">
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
        <div className="container mx-auto py-4">
            <DataTable columns={columns} data={data} />
        </div>
    );
};

export default ProductSellingTransactionPage;
