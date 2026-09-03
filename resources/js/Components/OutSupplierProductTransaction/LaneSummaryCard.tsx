import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/Components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
    HandCoins,
    Info,
    Minus,
    Receipt,
    TrendingDown,
    TrendingUp,
    type LucideIcon,
} from "lucide-react";
import { ReactNode } from "react";

type LaneTone = "vendor" | "recorded" | "variance";

const TONE_ICON: Record<LaneTone, LucideIcon> = {
    vendor: HandCoins,
    recorded: Receipt,
    variance: TrendingUp, // overridden per-variance below
};

// One consistent icon+color language per money lane (issue #84), used
// identically in the summary cards, the mobile product cards, and
// GrandTotalModal's grand-total footer — the plan's single shared source for
// "what does this color/icon mean".
const TONE_CLASSES: Record<LaneTone, { text: string; bg: string; border: string }> = {
    vendor: {
        text: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
    },
    recorded: {
        text: "text-blue-700",
        bg: "bg-blue-50",
        border: "border-blue-200",
    },
    variance: {
        text: "text-gray-500",
        bg: "bg-gray-50",
        border: "border-gray-200",
    },
};

function varianceClasses(variance?: "up" | "down" | "flat") {
    if (variance === "down") {
        return { text: "text-red-700", bg: "bg-red-50", border: "border-red-200" };
    }
    if (variance === "up") {
        return { text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200" };
    }
    return TONE_CLASSES.variance;
}

function varianceIcon(variance?: "up" | "down" | "flat") {
    if (variance === "down") return TrendingDown;
    if (variance === "up") return TrendingUp;
    return Minus;
}

export default function LaneSummaryCard({
    label,
    amount,
    tone,
    variance,
    formatRupiah,
    description,
    layout = "stacked",
    footnote,
}: {
    label: string;
    amount: number;
    tone: LaneTone;
    variance?: "up" | "down" | "flat";
    formatRupiah: (n: number) => string;
    description?: string;
    layout?: "stacked" | "inline";
    footnote?: ReactNode;
}) {
    const Icon = tone === "variance" ? varianceIcon(variance) : TONE_ICON[tone];
    const classes = tone === "variance" ? varianceClasses(variance) : TONE_CLASSES[tone];

    if (layout === "inline") {
        return (
            <div
                className={cn(
                    "flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5",
                    classes.bg,
                    classes.border,
                )}
            >
                <span className={cn("flex items-center gap-1.5 text-xs font-medium", classes.text)}>
                    <Icon size={14} className="shrink-0" />
                    {label}
                    {description && (
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Info size={12} className="shrink-0 opacity-60" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-[260px]">
                                    {description}
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    )}
                </span>
                <span className={cn("text-sm font-bold tabular-nums", classes.text)}>
                    {formatRupiah(amount)}
                </span>
            </div>
        );
    }

    return (
        <div className={cn("rounded-lg border p-3", classes.bg, classes.border)}>
            <div className="flex items-center justify-between">
                <span className={cn("flex items-center gap-1.5 text-sm font-medium", classes.text)}>
                    <Icon size={16} className="shrink-0" />
                    {label}
                </span>
                {description && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Info size={14} className={cn("shrink-0 opacity-60", classes.text)} />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-[260px]">
                                {description}
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
            </div>
            <p className={cn("mt-1 text-xl font-bold tabular-nums", classes.text)}>
                {formatRupiah(amount)}
            </p>
            {footnote && (
                <div className="mt-1 text-xs text-muted-foreground">{footnote}</div>
            )}
        </div>
    );
}
