import { useEffect, useState } from "react";

export type FontSize = "sm" | "md" | "lg" | "xl";

export const FONT_SIZE_KEY = "setor-barang-font-size";

export const FONT_SIZE_SCALE: Record<FontSize, string> = {
    sm: "87.5%",
    md: "100%",
    lg: "112.5%",
    xl: "125%",
};

export const FONT_SIZE_LABEL: Record<FontSize, string> = {
    sm: "Kecil (87.5%)",
    md: "Normal (100%)",
    lg: "Besar (112.5%)",
    xl: "Ekstra (125%)",
};

export function useFontSize() {
    const [fontSize, setFontSizeState] = useState<FontSize>(() => {
        try {
            const saved = localStorage.getItem(FONT_SIZE_KEY);
            if (saved && saved in FONT_SIZE_SCALE) {
                return saved as FontSize;
            }
            return "md";
        } catch {
            return "md";
        }
    });

    const setFontSize = (size: FontSize) => {
        setFontSizeState(size);
        try {
            localStorage.setItem(FONT_SIZE_KEY, size);
            document.documentElement.style.fontSize = FONT_SIZE_SCALE[size];
            // Dispatch a custom event so other components listening in the same window sync immediately
            window.dispatchEvent(
                new CustomEvent("app:fontsize-changed", { detail: size }),
            );
        } catch {}
    };

    // Apply scaling on mount and when changed
    useEffect(() => {
        try {
            document.documentElement.style.fontSize = FONT_SIZE_SCALE[fontSize];
        } catch {}

        const handleSync = (e: Event) => {
            const customEvent = e as CustomEvent<FontSize>;
            if (customEvent.detail && customEvent.detail in FONT_SIZE_SCALE) {
                setFontSizeState(customEvent.detail);
            }
        };

        const handleStorage = (e: StorageEvent) => {
            if (e.key === FONT_SIZE_KEY && e.newValue && e.newValue in FONT_SIZE_SCALE) {
                const newSize = e.newValue as FontSize;
                setFontSizeState(newSize);
                document.documentElement.style.fontSize = FONT_SIZE_SCALE[newSize];
            }
        };

        window.addEventListener("app:fontsize-changed", handleSync);
        window.addEventListener("storage", handleStorage);

        return () => {
            window.removeEventListener("app:fontsize-changed", handleSync);
            window.removeEventListener("storage", handleStorage);
        };
    }, [fontSize]);

    return {
        fontSize,
        setFontSize,
        FONT_SIZE_SCALE,
        FONT_SIZE_LABEL,
    };
}
