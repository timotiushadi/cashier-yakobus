import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/Components/ui/alert-dialog";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import axios from "axios";
import { FileText, RotateCcw } from "lucide-react";
import { Fragment, useState } from "react";

// ─── Single row (compact table row) ─────────────────────────────────────────
export function HistoryRow({
    item,
    refresh,
    showDate = false,
}: {
    item: any;
    refresh: () => void;
    showDate?: boolean;
}) {
    const [reverting, setReverting] = useState(false);

    const handleRevert = async () => {
        setReverting(true);
        try {
            const res = await axios.post(
                route("backsite.transaction.in.revert", item.id),
            );
            if (res.status === 200) {
                refresh();
                toast({ title: "Berhasil", description: res.data.message, duration: 1500 });
            }
        } catch (error: any) {
            toast({
                title: "Gagal",
                description: error?.response?.data?.message ?? error.message,
                variant: "destructive",
                duration: 2000,
            });
        } finally {
            setReverting(false);
        }
    };

    const createdAt = new Date(item.created_at);
    const time = createdAt.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
    });
    const dateLabel = showDate
        ? createdAt.toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
          })
        : null;

    return (
        <tr className="hover:bg-muted/30 transition-colors group">
            {/* ID */}
            <td className="px-3 py-2 whitespace-nowrap">
                <span className="font-mono text-[11px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    #{item.id}
                </span>
            </td>
            {/* Nama */}
            <td className="px-3 py-2 max-w-[160px]">
                <span className="text-sm font-medium text-foreground line-clamp-1">
                    {item.product?.name ?? "—"}
                </span>
            </td>
            {/* Qty */}
            <td className="px-3 py-2 whitespace-nowrap text-right">
                <Badge variant="secondary" className="font-mono text-xs">
                    {item.supply_quantity} pcs
                </Badge>
            </td>
            {/* Waktu */}
            <td className="px-3 py-2 whitespace-nowrap text-xs text-muted-foreground font-mono hidden sm:table-cell">
                {dateLabel ? `${dateLabel} ${time}` : time}
            </td>
            {/* Aksi */}
            <td className="px-3 py-2 whitespace-nowrap">
                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-muted-foreground hover:text-foreground"
                        title="Lihat nota"
                        onClick={() =>
                            window.open(
                                route("backsite.transaction.in.note", item.supplier?.id),
                                "_blank",
                            )
                        }
                    >
                        <FileText className="w-3.5 h-3.5" />
                    </Button>

                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="w-7 h-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                disabled={reverting}
                                title="Batalkan transaksi"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>
                                    Batalkan transaksi #{item.id}?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    Stok barang akan dikembalikan ke kondisi sebelum
                                    transaksi ini. Tindakan tidak bisa diulang.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogCancel>Tidak</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleRevert}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                {reverting ? "Memproses…" : "Ya, batalkan"}
                            </AlertDialogAction>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </td>
        </tr>
    );
}

// ─── Grouped table (E: group per supplier) ───────────────────────────────────
function groupBySupplier(items: any[]) {
    const map = new Map<string, { name: string; items: any[] }>();
    for (const item of items) {
        const key = item.supplier?.id ?? "unknown";
        const name = item.supplier?.name ?? "Tidak diketahui";
        if (!map.has(key)) map.set(key, { name, items: [] });
        map.get(key)!.items.push(item);
    }
    return Array.from(map.values());
}

export function HistoryTable({
    history,
    refresh,
    showDate = false,
}: {
    history: any[];
    refresh: () => void;
    showDate?: boolean;
}) {
    const groups = groupBySupplier(history);

    return (
        <ScrollArea className="flex-1 min-h-0">
            <table className="w-full text-sm border-collapse">
                <thead>
                    <tr className="bg-muted/50">
                        <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground w-[52px]">#</th>
                        <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Barang</th>
                        <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Qty</th>
                        <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground hidden sm:table-cell">Waktu</th>
                        <th className="px-3 py-2 w-[72px]"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {groups.map((group) => {
                        const totalQty = group.items.reduce(
                            (s, i) => s + (Number(i.supply_quantity) || 0),
                            0,
                        );
                        return (
                            <Fragment key={group.name}>
                                {/* Supplier sub-header */}
                                <tr className="bg-muted/20">
                                    <td
                                        colSpan={5}
                                        className="px-3 py-1.5"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-foreground">
                                                {group.name}
                                            </span>
                                            <Badge
                                                variant="secondary"
                                                className="text-[10px] px-1.5 py-0 h-4"
                                            >
                                                {group.items.length} item · {totalQty} pcs
                                            </Badge>
                                        </div>
                                    </td>
                                </tr>
                                {/* Rows */}
                                {group.items.map((item) => (
                                    <HistoryRow
                                        key={item.id}
                                        item={item}
                                        refresh={refresh}
                                        showDate={showDate}
                                    />
                                ))}
                            </Fragment>
                        );
                    })}
                </tbody>
            </table>
        </ScrollArea>
    );
}
