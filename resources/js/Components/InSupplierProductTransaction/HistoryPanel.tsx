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
import { HistoryTable } from "@/Components/InSupplierProductTransaction/HistoryCard";
import { ChevronDown, History } from "lucide-react";
import { useEffect, useState } from "react";

const COLLAPSE_KEY = "setor-barang-history-collapsed";

function useTotals(history: any[]) {
    const totalQty = history.reduce(
        (s, i) => s + (Number(i.supply_quantity) || 0),
        0,
    );
    return { count: history.length, totalQty };
}

// ─── Shared body: header info + table/loading/empty states ──────────────────
function HistoryBody({
    history,
    loadingHistory,
    refresh,
}: {
    history: any[];
    loadingHistory: boolean;
    refresh: () => void;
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
                    Belum ada riwayat hari ini.
                </p>
            </div>
        );
    }
    return <HistoryTable history={history} refresh={refresh} />;
}

// ─── Desktop: collapsible panel (right column) ───────────────────────────────
export function HistoryPanel({
    history,
    loadingHistory,
    refresh,
}: {
    history: any[];
    loadingHistory: boolean;
    refresh: () => void;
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

    return (
        <Collapsible
            open={open}
            onOpenChange={setOpen}
            className="w-full flex flex-col bg-white border border-border rounded-xl shadow-sm overflow-hidden"
        >
            <CollapsibleTrigger asChild>
                <button
                    type="button"
                    className="flex items-center gap-2 px-4 py-3 border-b border-border text-left hover:bg-muted/30 transition-colors"
                >
                    <span className="font-semibold text-sm text-foreground">
                        Riwayat Hari Ini
                    </span>
                    {count > 0 && (
                        <>
                            <Badge variant="secondary">{count} item</Badge>
                            <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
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
            <CollapsibleContent className="flex-1 flex flex-col min-h-0 data-[state=open]:flex-1">
                <div className="flex flex-col flex-1 min-h-0 max-h-[70vh] lg:max-h-none">
                    <HistoryBody
                        history={history}
                        loadingHistory={loadingHistory}
                        refresh={refresh}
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
}: {
    history: any[];
    loadingHistory: boolean;
    refresh: () => void;
}) {
    const { count, totalQty } = useTotals(history);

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
            <DrawerContent className="max-h-[80dvh]">
                <DrawerHeader className="text-left pb-2">
                    <DrawerTitle className="flex items-center gap-2 text-base">
                        Riwayat Hari Ini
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
                <div className="flex flex-col flex-1 min-h-0 overflow-hidden px-1 pb-4">
                    <HistoryBody
                        history={history}
                        loadingHistory={loadingHistory}
                        refresh={refresh}
                    />
                </div>
            </DrawerContent>
        </Drawer>
    );
}
