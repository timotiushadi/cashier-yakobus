import React, { useEffect, useState } from "react";
import { Supplier, columns } from "./columns";
import { DataTable } from "./data-table";

const SupplierPage: React.FC = () => {
    const [data, setData] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(route("api.supplier.list"));
                if (!response.ok) {
                    throw new Error("Failed to fetch session");
                }
                const session = await response.json();
                setData(session);
            } catch (err: any) {
                setError(err.message || "An error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div>Loading...</div>;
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

export default SupplierPage;
