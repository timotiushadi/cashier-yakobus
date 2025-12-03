// YearFilterButtons.tsx
import { Button } from "@/Components/ui/button";
import { ButtonGroup } from "../ui/button-group";

interface YearFilterButtonsProps {
    data: any[];
    yearFilter: number | null;
    onFilterChange: (year: number | null) => void;
}

export default function YearFilterButtons({
    data,
    yearFilter,
    onFilterChange,
}: YearFilterButtonsProps) {
    // Extract available years dynamically from barcodes
    const availableYears = Array.from(
        new Set(
            data
                .map((item) => {
                    const barcode = item.barcode?.toString() || "";
                    const yearDigits = barcode.slice(1, 3); // Example: "25" from "12501001"
                    const parsedYear = parseInt(`20${yearDigits}`, 10);
                    return isNaN(parsedYear) ? null : parsedYear;
                })
                .filter(Boolean),
        ),
    ).sort((a, b) => a - b);

    return (
        <ButtonGroup>
            <Button
                variant={yearFilter === null ? "default" : "outline"}
                onClick={() => onFilterChange(null)}
            >
                All
            </Button>

            {availableYears.map((year) => (
                <Button
                    key={year}
                    variant={yearFilter === year ? "default" : "outline"}
                    onClick={() => onFilterChange(year)}
                >
                    {year}
                </Button>
            ))}
        </ButtonGroup>
    );
}
