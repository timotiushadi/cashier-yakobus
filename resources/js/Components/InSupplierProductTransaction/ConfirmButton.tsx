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
import { Button } from "@/Components/ui/button";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { PackageCheck } from "lucide-react";
import { useState } from "react";

const formatRp = (value: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    })
        .format(value)
        .replace(/,00$/, ",-");

export default function ButtonWithAlert({
    formData,
    resetForm,
    refresh,
    itemCount,
    totalQuantity,
    totalValue,
    onAfterSubmit,
}: {
    formData: { items: any[] };
    resetForm: () => void;
    refresh: () => void;
    itemCount: number;
    totalQuantity: number;
    totalValue: number;
    onAfterSubmit?: () => void;
}) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const response = await axios.post(
                route("frontsite.in.product.update"),
                { data: formData },
            );

            if (response.status === 200) {
                toast({
                    title: "Berhasil",
                    description: "Barang masuk berhasil dicatat.",
                    duration: 3000,
                });
                resetForm();
                refresh();
                onAfterSubmit?.();
            } else {
                throw new Error("Server responded with an error.");
            }
        } catch (error) {
            toast({
                title: "Gagal",
                description: "Gagal menyimpan transaksi. Coba lagi.",
                variant: "destructive",
                duration: 2000,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const disabled = isSubmitting || itemCount === 0;

    return (
        <AlertDialog>
            <div className="h-full flex flex-col rounded-xl border border-border bg-white p-3 sm:p-4 gap-2">
                {/* Compact stats row */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col items-center text-center gap-0.5 rounded-lg bg-muted/40 py-2">
                        <span className="text-xs text-muted-foreground">
                            Jenis
                        </span>
                        <span className="text-xl font-bold text-foreground leading-none">
                            {itemCount}
                        </span>
                    </div>
                    <div className="flex flex-col items-center text-center gap-0.5 rounded-lg bg-muted/40 py-2">
                        <span className="text-xs text-muted-foreground">
                            Qty
                        </span>
                        <span className="text-xl font-bold text-foreground leading-none">
                            {totalQuantity}
                        </span>
                    </div>
                </div>

                {/* Recap list — fills remaining space usefully instead of empty gap */}
                <div className="flex-1 min-h-0 flex flex-col rounded-lg bg-muted/30 overflow-hidden">
                    <span className="text-xs font-medium text-muted-foreground px-2 pt-2 pb-1 shrink-0">
                        Rincian
                    </span>
                    {itemCount === 0 ? (
                        <p className="flex-1 flex items-center justify-center text-center text-sm text-muted-foreground px-2">
                            Belum ada barang
                        </p>
                    ) : (
                        <ScrollArea className="flex-1 px-2">
                            <ul className="space-y-1.5 pb-2">
                                {formData.items.map((item, i) => (
                                    <li
                                        key={item.id ?? i}
                                        className="flex items-center justify-between gap-1 text-sm"
                                    >
                                        <span className="truncate text-foreground">
                                            {item.name}
                                        </span>
                                        <span className="shrink-0 font-semibold text-muted-foreground">
                                            ×{item.quantity}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </ScrollArea>
                    )}
                </div>

                {/* Total value */}
                <div className="flex flex-col items-center justify-center gap-0.5 rounded-lg bg-emerald-50 px-2.5 py-2 shrink-0">
                    <span className="text-xs text-emerald-700">
                        Total Nilai
                    </span>
                    <span className="text-base font-bold text-emerald-700 leading-none">
                        {formatRp(totalValue)}
                    </span>
                </div>

                <AlertDialogTrigger asChild>
                    <Button
                        type="button"
                        className="w-full h-12 text-base gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 shrink-0"
                        disabled={disabled}
                    >
                        <PackageCheck className="w-5 h-5 shrink-0" />
                        <span className="truncate">
                            {isSubmitting ? "Menyimpan…" : "Simpan Setoran"}
                        </span>
                    </Button>
                </AlertDialogTrigger>
            </div>

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Konfirmasi Setoran</AlertDialogTitle>
                    <AlertDialogDescription>
                        {itemCount} jenis barang, total {totalQuantity} pcs (
                        {formatRp(totalValue)}) akan dicatat sebagai barang
                        masuk. Lanjutkan?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleSubmit}>
                    Ya, Simpan
                </AlertDialogAction>
            </AlertDialogContent>
        </AlertDialog>
    );
}
