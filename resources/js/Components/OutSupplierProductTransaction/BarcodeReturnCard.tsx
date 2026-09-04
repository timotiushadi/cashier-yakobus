import InputError from "@/Components/InputError";
import { Button } from "@/Components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Keyboard, ScanBarcode, ScanSearch } from "lucide-react";
import { useState } from "react";

/**
 * Barcode entry for "barang kembali" (returned goods) counting - same
 * scan/manual pattern as Setor Barang's BarcodeCard (issue: add scanner
 * support to Pengembalian & Bagi Hasil), duplicated rather than imported
 * cross-feature to keep this component scoped to
 * Components/OutSupplierProductTransaction per the project's feature-scoped
 * component convention. Each successful scan bumps that product's "Sisa
 * Real" count by 1 (see handleBarcodeScan in the page) - it does not build
 * a separate cart/list like Setor Barang does, since this page's model is
 * per-product hand-count, not a submitted line-item batch.
 */
export default function BarcodeReturnCard({
    barcodeInputRef,
    onBarcodeSubmit,
    loading,
    refocus,
}: {
    barcodeInputRef: React.RefObject<{ focus: () => void }>;
    onBarcodeSubmit: (barcode: string) => Promise<void>;
    loading: boolean;
    refocus: () => void;
}) {
    const [tempBarcode, setTempBarcode] = useState("");
    const [error, setError] = useState("");
    const [isManual, setIsManual] = useState(false);

    const toggleMode = () => {
        setIsManual((prev) => !prev);
        refocus();
        toast({
            title: isManual ? "Mode Scanner" : "Mode Manual",
            description: isManual
                ? "Gunakan barcode scanner"
                : "Input barcode secara manual",
            duration: 1200,
        });
    };

    const submit = async () => {
        const val = tempBarcode.trim();
        if (!val) {
            setError("Barcode tidak boleh kosong.");
            return;
        }
        setError("");
        try {
            await onBarcodeSubmit(val);
            setTempBarcode("");
        } catch {
            setError("Gagal memproses barcode. Coba lagi.");
        } finally {
            refocus();
        }
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") submit();
    };

    return (
        <div className="bg-white border border-border rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
                <ScanBarcode className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">
                    Scan Barang Kembali
                </span>
                <span className="ml-auto text-xs text-muted-foreground">
                    {isManual ? "Mode Manual" : "Mode Scanner"}
                </span>
            </div>

            <div className="flex items-center gap-2">
                {/* Refocus */}
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0 gap-1.5 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                    onClick={refocus}
                    title="Refocus ke input barcode"
                >
                    <ScanSearch className="w-4 h-4" />
                    Fokus
                </Button>

                {/* Toggle manual/scanner */}
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={toggleMode}
                    title={isManual ? "Pakai Scanner" : "Input Manual"}
                >
                    <Keyboard className="w-4 h-4" />
                </Button>

                {/* Barcode Input */}
                <div className="flex-1">
                    <input
                        id="barcode-return"
                        type="text"
                        inputMode={isManual ? "numeric" : "none"}
                        className="w-full h-10 px-3 text-sm border border-border rounded-lg bg-muted/40 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary placeholder:text-muted-foreground transition"
                        value={tempBarcode}
                        onChange={(e) => setTempBarcode(e.target.value)}
                        onKeyDown={onKeyDown}
                        placeholder="Scan barcode barang kembali atau ketik manual…"
                        // @ts-expect-error ref shape mismatch with custom TextInput
                        ref={barcodeInputRef}
                        disabled={loading}
                        autoComplete="off"
                    />
                    {error && (
                        <InputError className="mt-1 text-xs" message={error} />
                    )}
                </div>

                {/* Search */}
                <Button
                    type="button"
                    size="sm"
                    className="shrink-0 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={submit}
                    disabled={loading}
                >
                    <ScanBarcode className="w-4 h-4" />
                    Cari
                </Button>
            </div>
        </div>
    );
}
