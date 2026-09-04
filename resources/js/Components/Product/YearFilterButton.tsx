// YearFilterButtons.tsx
import { Tabs, TabsList, TabsTrigger } from "@/Components/ui/tabs";
import React from "react";

interface YearFilterButtonsProps<T> {
    data: T[];
    yearFilter: number | null;
    onFilterChange: (year: number | null) => void;
    getYear: (item: T) => number | null; // 🔥 extractor function
}

const ALL_VALUE = "all";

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

        return Array.from(new Set(years)).sort((a, b) => b - a);
    }, [data, getYear]);

    return (
        <Tabs
            value={yearFilter === null ? ALL_VALUE : String(yearFilter)}
            onValueChange={(value) =>
                onFilterChange(value === ALL_VALUE ? null : Number(value))
            }
        >
            <TabsList className="h-9 bg-muted/60">
                <TabsTrigger value={ALL_VALUE} className="px-3 text-xs">
                    All
                </TabsTrigger>
                {availableYears.map((year) => (
                    <TabsTrigger
                        key={year}
                        value={String(year)}
                        className="px-3 text-xs"
                    >
                        {year}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
