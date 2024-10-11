import React, { useEffect, useState } from "react";
import { Role, columns } from "./columns";
import { DataTable } from "./data-table";

const RolePage: React.FC = () => {
    const [data, setData] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(route("api.role.list"));
                if (!response.ok) {
                    throw new Error("Failed to fetch roles");
                }
                const roles = await response.json();
                setData(roles);
            } catch (err: any) {
                setError(err.message || "An error occurred");
            } finally {
                // add 3 seconds delay
                setTimeout(() => setLoading(false), 300);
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

export default RolePage;
