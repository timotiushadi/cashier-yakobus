import { Badge } from "@/Components/ui/badge";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/Components/ui/collapsible";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/Components/ui/drawer";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { HistoryTable } from "@/Components/InSupplierProductTransaction/HistoryCard";
import { ChevronDown, History } from "lucide-react";
import { useEffect, useState } from "react";

const COLLAPSE_KEY = "setor-barang-history-collapsed";

export type HistoryRange = "today" | "7d" | "30d" | "custom";

const RANGE_OPTIONS: { value: HistoryRange; label: string }[] = [
    { value: "today", label: "Hari Ini" },
    { value: "7d", label: "7 Hari" },
    { value: "30d", label: "30 Hari" },
    { value: "custom", label: "Tanggal" },
];

function getRangeTitle(range: HistoryRange, customDate: string): string {
    switch (range) {
        case "7d":
            return "Riwayat 7 Hari Terakhir";
        case "30d":
            return "Riwayat 30 Hari Terakhir";
        case "custom":
            return customDate ? `Riwayat ${customDate}` : "Riwayat Tanggal";
        default:
            return "Riwayat Hari Ini";
    }
}

function useTotals(history: any[]) {
    const totalQty = history.reduce(
        (s, i) => s + (Number(i.supply_quantity) || 0),
        0,
    );
    return { count: history.length, totalQty };
}

function HistoryRangeFilter({
    range,
    onRangeChange,
    customDate,
    onCustomDateChange,
}: {
    range: HistoryRange;
    onRangeChange: (next: HistoryRange) => void;
    customDate: string;
    onCustomDateChange: (next: string) => void;
}) {
    return (
        <div className="px-3 py-2 border-b border-border bg-muted/20 space-y-2 shrink-0">
            <div className="grid grid-cols-4 gap-1 bg-muted p-0.5 rounded-md">
                {RANGE_OPTIONS.map((opt) => (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onRangeChange(opt.value)}
                        className={`px-1.5 py-1 rounded text-[11px] font-medium transition-colors ${
                            range === opt.value
                                ? "bg-white text-foreground shadow-xs"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
            {range === "custom" && (
                <Input
                    type="date"
                    value={customDate}
                    onChange={(e) => onCustomDateChange(e.target.value)}
                    className="h-7 text-xs bg-white"
                />
            )}
        </div>
    );
}

// ─── Shared body: header info + table/loading/empty states ──────────────────
function HistoryBody({
    history,
    loadingHistory,
    refresh,
    showDate,
}: {
    history: any[];
    loadingHistory: boolean;
    refresh: () => void;
    showDate: boolean;
}) {
    if (loadingHistory) {
        return (
            <div className="flex-1 flex items-center justify-center py-10">
                <div className="flex flex-col items-center gap-2">
                    <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    <span className="text-xs text-muted-foreground">Memuat…</span>
                </div>
            </div>
        );
    }
    if (history.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-1 py-10 text-center px-4">
                <p className="text-sm text-muted-foreground">
                    Belum ada riwayat pada periode ini.
                </p>
            </div>
        );
    }
    return <HistoryTable history={history} refresh={refresh} showDate={showDate} />;
}

// ─── Desktop: collapsible panel (right column) ───────────────────────────────
export function HistoryPanel({
    history,
    loadingHistory,
    refresh,
    range = "today",
    onRangeChange,
    customDate = "",
    onCustomDateChange,
}: {
    history: any[];
    loadingHistory: boolean;
    refresh: () => void;
    range?: HistoryRange;
    onRangeChange?: (next: HistoryRange) => void;
    customDate?: string;
    onCustomDateChange?: (next: string) => void;
}) {
    const { count, totalQty } = useTotals(history);
    const [open, setOpen] = useState(() => {
        try {
            return localStorage.getItem(COLLAPSE_KEY) !== "1";
        } catch {
            return true;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(COLLAPSE_KEY, open ? "0" : "1");
        } catch {}
    }, [open]);

    const showDate = range === "7d" || range === "30d";

    return (
        <Collapsible
            open={open}
            onOpenChange={setOpen}
            className="w-full h-full flex flex-col bg-white border border-border rounded-xl shadow-sm overflow-hidden"
        >
            <CollapsibleTrigger asChild>
                <button
                    type="button"
                    className="flex items-center gap-2 px-4 py-3 border-b border-border text-left hover:bg-muted/30 transition-colors shrink-0"
                >
                    <span className="font-semibold text-sm text-foreground truncate">
                        {getRangeTitle(range, customDate)}
                    </span>
                    {count > 0 && (
                        <>
                            <Badge variant="secondary" className="shrink-0">
                                {count} item
                            </Badge>
                            <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 shrink-0">
                                {totalQty} pcs
                            </Badge>
                        </>
                    )}
                    <ChevronDown
                        className={`w-4 h-4 text-muted-foreground ml-auto shrink-0 transition-transform ${
                            open ? "rotate-180" : ""
                        }`}
                    />
                </button>
            </CollapsibleTrigger>
            <CollapsibleContent className="flex-1 flex flex-col min-h-0 overflow-hidden data-[state=open]:flex-1">
                {onRangeChange && onCustomDateChange && (
                    <HistoryRangeFilter
                        range={range}
                        onRangeChange={onRangeChange}
                        customDate={customDate}
                        onCustomDateChange={onCustomDateChange}
                    />
                )}
                <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                    <HistoryBody
                        history={history}
                        loadingHistory={loadingHistory}
                        refresh={refresh}
                        showDate={showDate}
                    />
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
}

// ─── Mobile: FAB button + bottom sheet ───────────────────────────────────────
export function MobileHistorySheet({
    history,
    loadingHistory,
    refresh,
    range = "today",
    onRangeChange,
    customDate = "",
    onCustomDateChange,
}: {
    history: any[];
    loadingHistory: boolean;
    refresh: () => void;
    range?: HistoryRange;
    onRangeChange?: (next: HistoryRange) => void;
    customDate?: string;
    onCustomDateChange?: (next: string) => void;
}) {
    const { count, totalQty } = useTotals(history);
    const showDate = range === "7d" || range === "30d";

    return (
        <Drawer>
            <DrawerTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5 bg-white shadow-sm"
                >
                    <History className="w-4 h-4" />
                    Riwayat
                    {count > 0 && (
                        <Badge variant="secondary" className="ml-0.5">
                            {count}
                        </Badge>
                    )}
                </Button>
            </DrawerTrigger>
            <DrawerContent className="max-h-[85dvh] flex flex-col">
                <DrawerHeader className="text-left pb-2 shrink-0">
                    <DrawerTitle className="flex items-center gap-2 text-base flex-wrap">
                        {getRangeTitle(range, customDate)}
                        {count > 0 && (
                            <>
                                <Badge variant="secondary">{count} item</Badge>
                                <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                                    {totalQty} pcs
                                </Badge>
                            </>
                        )}
                    </DrawerTitle>
                </DrawerHeader>
                {onRangeChange && onCustomDateChange && (
                    <HistoryRangeFilter
                        range={range}
                        onRangeChange={onRangeChange}
                        customDate={customDate}
                        onCustomDateChange={onCustomDateChange}
                    />
                )}
                <div className="flex flex-col flex-1 min-h-0 overflow-hidden px-1 pb-4">
                    <HistoryBody
                        history={history}
                        loadingHistory={loadingHistory}
                        refresh={refresh}
                        showDate={showDate}
                    />
                </div>
            </DrawerContent>
        </Drawer>
    );
}
