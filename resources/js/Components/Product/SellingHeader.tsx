import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/Components/ui/alert-dialog";
import { Checkbox } from "@/Components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export interface BulkSellingPayload {
    year: number | null;
    is_selling: boolean;
    exclusive?: boolean;
}

interface SellingHeaderProps {
    year: number | null;
    // Counts cover the selected year tab (all products when year is null).
    total: number;
    selling: number;
    disabled: boolean;
    onConfirm: (payload: BulkSellingPayload) => void;
}

interface PendingAction {
    title: string;
    description: string;
    payload: BulkSellingPayload;
}

export default function SellingHeader({
    year,
    total,
    selling,
    disabled,
    onConfirm,
}: SellingHeaderProps) {
    const [pending, setPending] = useState<PendingAction | null>(null);

    const scope = year ?? "Semua";
    const checked =
        selling === 0 ? false : selling === total ? true : "indeterminate";

    // A partly selling tab becomes fully selling first.
    const toggleAll = () => {
        const isSelling = checked !== true;

        setPending({
            title: `${isSelling ? "Jual" : "Stop Jual"} ${scope}?`,
            description: isSelling
                ? `${total} produk akan dijual.`
                : `${total} produk akan berhenti dijual.`,
            payload: { year, is_selling: isSelling },
        });
    };

    const sellOnlyThisYear = () =>
        setPending({
            title: `Hanya Jual ${year}?`,
            description: `${total} produk tahun ${year} akan dijual. Semua produk tahun lain akan berhenti dijual.`,
            payload: { year, is_selling: true, exclusive: true },
        });

    return (
        <div className="flex items-center gap-2 whitespace-nowrap">
            <Checkbox
                aria-label={`Jual ${scope}`}
                title={`${selling} dari ${total} produk dijual`}
                checked={checked}
                disabled={disabled || total === 0}
                onCheckedChange={toggleAll}
            />
            <span>Selling?</span>

            {year && (
                // Non-modal, so the dialog opened from the menu keeps focus.
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger
                        aria-label="Opsi jual massal"
                        disabled={disabled}
                        className="rounded p-1 hover:bg-muted"
                    >
                        <ChevronDown className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem onSelect={sellOnlyThisYear}>
                            Hanya Jual {year}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}

            <AlertDialog
                open={pending !== null}
                onOpenChange={(open) => !open && setPending(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{pending?.title}</AlertDialogTitle>
                        <AlertDialogDescription className="whitespace-normal">
                            {pending?.description} Kolom pencarian tidak
                            membatasi aksi ini.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() =>
                                pending && onConfirm(pending.payload)
                            }
                        >
                            Lanjutkan
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
