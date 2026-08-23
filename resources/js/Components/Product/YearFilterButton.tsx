// YearFilterButtons.tsx
import { Button } from "@/Components/ui/button";
import React from "react";
import { ButtonGroup } from "../ui/button-group";

interface YearFilterButtonsProps<T> {
    data: T[];
    yearFilter: number | null;
    onFilterChange: (year: number | null) => void;
    getYear: (item: T) => number | null; // 🔥 extractor function
}

export default function YearFilterButtons<T>({
    data,
    yearFilter,
    onFilterChange,
    getYear,
}: YearFilterButtonsProps<T>) {
    const availableYears = React.useMemo(() => {
        const years = data
            .map(getYear)
            .filter((year): year is number => year !== null && !isNaN(year));

        return Array.from(new Set(years)).sort((a, b) => a - b);
    }, [data, getYear]);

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
