export const formatRupiah = (amount: number): string => {
    return (amount || 0).toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    });
};

export const formatCompactRupiah = (amount: number): string => {
    if (!amount || amount === 0) return "Rp 0";
    const abs = Math.abs(amount);
    if (abs >= 1_000_000_000) {
        return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
    }
    if (abs >= 1_000_000) {
        return `Rp ${(amount / 1_000_000).toFixed(1).replace(".", ",")} jt`;
    }
    if (abs >= 1_000) {
        return `Rp ${(amount / 1_000).toFixed(0)} rb`;
    }
    return formatRupiah(amount);
};

export type ChangeAnalysis = {
    percentage: number | null;
    formatted: string;
    isUp: boolean;
    isDown: boolean;
    isZero: boolean;
    hasComparison: boolean;
};

export const calculatePercentageChange = (
    current: number,
    previous: number
): ChangeAnalysis => {
    if (previous === 0) {
        return {
            percentage: null,
            formatted: current > 0 ? "Data baru" : "Tidak ada transaksi",
            isUp: current > 0,
            isDown: false,
            isZero: current === 0,
            hasComparison: false,
        };
    }

    const diff = current - previous;
    const pct = (diff / previous) * 100;
    const rounded = parseFloat(pct.toFixed(1));

    return {
        percentage: rounded,
        formatted: `${rounded > 0 ? "+" : ""}${rounded}%`,
        isUp: rounded > 0,
        isDown: rounded < 0,
        isZero: rounded === 0,
        hasComparison: true,
    };
};

export const METHOD_PALETTE: Record<
    string,
    { bg: string; text: string; fill: string; border: string }
> = {
    "Transfer via BCA": {
        bg: "bg-blue-50 dark:bg-blue-950/40",
        text: "text-blue-700 dark:text-blue-300",
        fill: "#2563EB",
        border: "border-blue-200 dark:border-blue-800",
    },
    "Cash/Tunai": {
        bg: "bg-purple-50 dark:bg-purple-950/40",
        text: "text-purple-700 dark:text-purple-300",
        fill: "#8B5CF6",
        border: "border-purple-200 dark:border-purple-800",
    },
    QRIS: {
        bg: "bg-amber-50 dark:bg-amber-950/40",
        text: "text-amber-700 dark:text-amber-300",
        fill: "#F59E0B",
        border: "border-amber-200 dark:border-amber-800",
    },
};
