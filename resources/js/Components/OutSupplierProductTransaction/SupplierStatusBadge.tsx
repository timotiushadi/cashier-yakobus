import { Badge } from "@/Components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/Components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

type SupplierLockStatus = "counting" | "submitted" | null | undefined;

/**
 * The counting-lock status (issue #87), shown consistently wherever a
 * supplier's lock state is surfaced. Always carries an icon + short text —
 * never color alone (accessibility: color-not-only) — with the fuller
 * explanation available on hover/focus via tooltip instead of a separate
 * paragraph duplicated elsewhere on the page.
 */
export default function SupplierStatusBadge({
    status,
    size = "default",
}: {
    status: SupplierLockStatus;
    size?: "sm" | "default";
}) {
    if (!status) return null;

    const isSubmitted = status === "submitted";
    const label = isSubmitted ? "Sudah Disubmit" : "Sedang Dihitung";
    const description = isSubmitted
        ? "Data sudah disubmit — vendor telah dibawa pulang, tidak bisa diubah."
        : "Vendor sedang dihitung — edit masih bisa, lalu klik Simpan & Cetak.";

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Badge
                        variant="outline"
                        className={cn(
                            "gap-1 border-transparent font-semibold cursor-default",
                            size === "sm" ? "text-[10px] px-1.5 py-0" : "text-xs",
                            isSubmitted
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-700",
                        )}
                    >
                        <Lock size={size === "sm" ? 10 : 12} />
                        {label}
                    </Badge>
                </TooltipTrigger>
                <TooltipContent className="max-w-[260px]">
                    {description}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
