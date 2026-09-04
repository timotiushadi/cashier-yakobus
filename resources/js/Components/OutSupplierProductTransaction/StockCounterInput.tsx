import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

/**
 * The "Sisa Nyata" (hand-count) stepper, shared between the desktop table
 * cell and the mobile product card. Default +/- buttons are 44x44px to clear
 * the minimum touch target size; the old px-2 py-1 text buttons were well
 * under that. `size="sm"` is a deliberately smaller variant for tight spots
 * (the mobile card's "Sisa Real" grid cell) where the full 44px footprint
 * crowds its neighbors - still comfortably tappable, just not the default.
 */
export default function StockCounterInput({
    value,
    onChange,
    onIncrement,
    onDecrement,
    disabled = false,
    size = "default",
}: {
    value: number;
    onChange: (value: string) => void;
    onIncrement: () => void;
    onDecrement: () => void;
    disabled?: boolean;
    size?: "default" | "sm";
}) {
    const isSm = size === "sm";

    return (
        <div className={cn("flex items-center justify-center", isSm ? "gap-1.5" : "gap-2")}>
            <Button
                type="button"
                size="icon"
                variant="outline"
                className={cn("shrink-0", isSm ? "h-8 w-8" : "h-11 w-11")}
                disabled={disabled}
                onClick={onDecrement}
                aria-label="Kurangi stok nyata"
            >
                <Minus size={isSm ? 14 : 18} />
            </Button>

            <Input
                type="number"
                inputMode="numeric"
                disabled={disabled}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={cn("text-center", isSm ? "h-8 w-11 px-1" : "h-11 w-16")}
            />

            <Button
                type="button"
                size="icon"
                variant="outline"
                className={cn("shrink-0", isSm ? "h-8 w-8" : "h-11 w-11")}
                disabled={disabled}
                onClick={onIncrement}
                aria-label="Tambah stok nyata"
            >
                <Plus size={isSm ? 14 : 18} />
            </Button>
        </div>
    );
}
