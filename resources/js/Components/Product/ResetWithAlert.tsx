import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/Components/ui/alert-dialog";
import { Button } from "@/Components/ui/button";

export default function ResetWithAlert({ handleReset }) {
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    variant="destructive"
                    size="sm"
                    className="bg-red-500 hover:bg-red-300"
                >
                    Tutup Siklus
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Tutup siklus minggu ini?</AlertDialogTitle>
                    {/*
                     * The old copy promised "all quantities to 0", which is no
                     * longer what happens (issue #86). Spelling out both rules
                     * matters here: the person pressing this needs to know the
                     * freezer stock survives, or they will not press it.
                     */}
                    <AlertDialogDescription asChild>
                        <div className="space-y-2 text-sm">
                            <p>Stok akan diatur ulang dengan aturan:</p>
                            <ul className="list-disc space-y-1 pl-5">
                                <li>
                                    Produk vendor biasa &rarr; <b>0</b>, karena
                                    barangnya dibawa pulang dan disetor ulang
                                    minggu depan.
                                </li>
                                <li>
                                    Produk bertanda{" "}
                                    <b className="text-amber-700">MENGENDAP</b>{" "}
                                    &rarr; <b>sisa hasil hitung</b> pengembalian,
                                    bukan 0.
                                </li>
                            </ul>
                            <p>
                                Semua perubahan dicatat di history reset. Tidak
                                bisa dibatalkan.
                            </p>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-red-600 text-white hover:bg-red-700"
                        onClick={handleReset}
                    >
                        Tutup Siklus
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
