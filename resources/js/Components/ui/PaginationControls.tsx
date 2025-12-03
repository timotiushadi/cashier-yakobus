// PaginationControls.tsx
import { Button } from "@/Components/ui/button";
import {
    ChevronFirst,
    ChevronLast,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

interface PaginationControlsProps {
    table: any; // You can type this as Table<TData> if you want stronger typing
}

export default function PaginationControls({ table }: PaginationControlsProps) {
    const currentPage = table.getState().pagination.pageIndex + 1;
    const totalPages = table.getPageCount();

    const goToFirstPage = () => table.setPageIndex(0);
    const goToLastPage = () => table.setPageIndex(totalPages - 1);

    return (
        <div className="flex items-center gap-2 flex-wrap justify-end">
            <span className="text-sm text-muted-foreground">
                Page <span className="font-semibold">{currentPage}</span> of{" "}
                <span className="font-semibold">{totalPages}</span>
            </span>

            <div className="flex gap-1">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={goToFirstPage}
                    disabled={!table.getCanPreviousPage()}
                >
                    <ChevronFirst />
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                >
                    <ChevronLeft />
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                >
                    <ChevronRight />
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={goToLastPage}
                    disabled={!table.getCanNextPage()}
                >
                    <ChevronLast />
                </Button>
            </div>
        </div>
    );
}
