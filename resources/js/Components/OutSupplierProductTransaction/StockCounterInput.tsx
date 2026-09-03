import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Minus, Plus } from "lucide-react";

/**
 * The "Sisa Nyata" (hand-count) stepper, shared between the desktop table
 * cell and the mobile product card. +/- buttons are 44x44px to clear the
 * minimum touch target size; the old px-2 py-1 text buttons were well under
 * that.
 */
export default function StockCounterInput({
    value,
    onChange,
    onIncrement,
    onDecrement,
    disabled = false,
}: {
    value: number;
    onChange: (value: string) => void;
    onIncrement: () => void;
    onDecrement: () => void;
    disabled?: boolean;
}) {
    return (
        <div className="flex items-center justify-center gap-2">
            <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-11 w-11 shrink-0"
                disabled={disabled}
                onClick={onDecrement}
                aria-label="Kurangi stok nyata"
            >
                <Minus size={18} />
            </Button>

            <Input
                type="number"
                inputMode="numeric"
                disabled={disabled}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-11 w-16 text-center"
            />

            <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-11 w-11 shrink-0"
                disabled={disabled}
                onClick={onIncrement}
                aria-label="Tambah stok nyata"
            >
                <Plus size={18} />
            </Button>
        </div>
    );
}
