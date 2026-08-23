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

export default function ActivateNewPeriodAlert({
    handleActivateNewPeriod,
}) {
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    variant="default"
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-500"
                >
                    Aktifkan Periode Baru
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Aktifkan Periode Baru?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Semua harga yang sudah di-set untuk periode berikutnya
                        akan menjadi harga aktif, dan semua produk baru yang
                        tertunda akan mulai dijual. Tindakan ini tidak dapat
                        dibatalkan.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                        onClick={handleActivateNewPeriod}
                    >
                        Aktifkan
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
