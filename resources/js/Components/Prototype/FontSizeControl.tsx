import {
    FontSize,
    FONT_SIZE_LABEL,
    FONT_SIZE_SCALE,
    useFontSize,
} from "@/hooks/useFontSize";
import { ALargeSmall } from "lucide-react";
import React from "react";

interface FontSizeControlProps {
    showLabel?: boolean;
    className?: string;
    theme?: "light" | "dark";
}

export default function FontSizeControl({
    showLabel = true,
    className = "",
    theme = "light",
}: FontSizeControlProps) {
    const { fontSize, setFontSize } = useFontSize();

    const isDark = theme === "dark";

    return (
        <div
            className={`inline-flex items-center rounded-lg border p-0.5 shadow-2xs transition-colors ${
                isDark
                    ? "border-slate-700 bg-slate-800 text-slate-300"
                    : "border-slate-200 bg-slate-50 text-slate-600"
            } ${className}`}
            role="group"
            aria-label="Pengaturan Skala Teks Antarmuka"
        >
            <span
                className={`px-2 text-xs font-medium flex items-center gap-1 shrink-0 ${
                    isDark ? "text-slate-400" : "text-slate-500"
                }`}
            >
                <ALargeSmall className="h-3.5 w-3.5 opacity-80" />
                {showLabel && <span className="hidden sm:inline">Skala:</span>}
            </span>

            <div className="inline-flex gap-0.5">
                {(Object.keys(FONT_SIZE_SCALE) as FontSize[]).map((size) => {
                    const isActive = fontSize === size;
                    return (
                        <button
                            key={size}
                            type="button"
                            onClick={() => setFontSize(size)}
                            className={`rounded px-2.5 py-1 text-xs font-semibold transition-all ${
                                isActive
                                    ? isDark
                                        ? "bg-emerald-600 text-white shadow-xs font-bold"
                                        : "bg-white text-slate-900 shadow-sm border border-slate-200/90 font-bold"
                                    : isDark
                                      ? "text-slate-400 hover:text-slate-100 hover:bg-slate-700/60"
                                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                            }`}
                            aria-pressed={isActive}
                            title={`Skala Teks: ${FONT_SIZE_LABEL[size]}`}
                        >
                            {size.toUpperCase()}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
