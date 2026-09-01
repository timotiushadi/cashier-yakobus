import React, { useEffect, useState } from "react";
import { ProductSellingTransaction, columns } from "./columns";
import { DataTable } from "./data-table";

const ProductSellingTransactionPage: React.FC = () => {
    const [data, setData] = useState<ProductSellingTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    // Backend now paginates (issue #60) - track current/last page from the
    // Laravel paginator response instead of fetching the whole table once.
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const fetchData = async (pageNumber: number = page) => {
        try {
            setLoading(true);
            const response = await fetch(
                route("api.selling.list", { page: pageNumber }),
            );
            if (!response.ok) {
                throw new Error("Failed to fetch selling transaction list");
            }
            const json = await response.json();
            setData(json.data);
            setPage(json.current_page);
            setLastPage(json.last_page);
        } catch (err: any) {
            setError(err.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchData(1);
    }, []);

    if (loading) {
        return (
            <div className="mx-auto p-4">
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
                columns={columns}
                data={data}
                onRefresh={() => fetchData(page)}
                page={page}
                lastPage={lastPage}
                onPageChange={fetchData}
            />
        </div>
    );
};

export default ProductSellingTransactionPage;
