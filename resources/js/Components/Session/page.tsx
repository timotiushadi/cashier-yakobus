import React, { useEffect, useState } from "react";
import { Session, columns } from "./columns";
import { DataTable } from "./data-table";

const SessionPage: React.FC = () => {
    const [data, setData] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(route("api.session.list"));
                if (!response.ok) {
                    throw new Error("Failed to fetch sessions");
                }
                const sessions = await response.json();
                console.log(sessions);
                setData(sessions);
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

export default SessionPage;
