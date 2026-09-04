import { Badge } from "@/Components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/Components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Circle, Lock } from "lucide-react";

type SupplierLockStatus = "counting" | "submitted" | null | undefined;

/**
 * The counting-lock status (issue #87), shown consistently wherever a
 * supplier's lock state is surfaced. Always carries an icon + short text —
 * never color alone (accessibility: color-not-only) — with the fuller
 * explanation available on hover/focus via tooltip instead of a separate
 * paragraph duplicated elsewhere on the page.
 *
 * A falsy status used to render nothing (bare chevron in the caller) — now
 * it renders an explicit "Belum Mulai" pill instead, so every vendor row
 * carries a definite selesai/belum-selesai marker rather than leaving
 * "not started yet" as the absence of a badge.
 */
export default function SupplierStatusBadge({
    status,
    size = "default",
}: {
    status: SupplierLockStatus;
    size?: "sm" | "default";
}) {
    const isSubmitted = status === "submitted";
    const isCounting = status === "counting";

    const label = isSubmitted
        ? "Sudah Disubmit"
        : isCounting
          ? "Sedang Dihitung"
          : "Belum Mulai";
    const description = isSubmitted
        ? "Data sudah disubmit — vendor telah dibawa pulang, tidak bisa diubah."
        : isCounting
          ? "Vendor sedang dihitung — edit masih bisa, lalu klik Simpan & Cetak."
          : "Vendor belum mulai dihitung hari ini.";
    const Icon = isSubmitted || isCounting ? Lock : Circle;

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
                                : isCounting
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-600",
                        )}
                    >
                        <Icon size={size === "sm" ? 10 : 12} />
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
