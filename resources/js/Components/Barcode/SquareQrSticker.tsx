import React, { useEffect } from "react";
import {
    getStickerFontCss,
    STICKER_FONT_FAMILY,
    STICKER_FONT_WEIGHT,
} from "./stickerFont";

export type QrStickerSize = "1.5" | "2" | "3" | "4";

export const QR_STICKER_SIZES: {
    value: QrStickerSize;
    label: string;
    boxCm: number;
    qrMm: number;
    fontPt: number;
    padMm: number;
}[] = [
    { value: "1.5", label: "1.5 × 1.5 cm", boxCm: 1.5, qrMm: 7.5, fontPt: 5.5, padMm: 0.5 },
    { value: "2", label: "2 × 2 cm", boxCm: 2, qrMm: 10.5, fontPt: 7, padMm: 0.8 },
    { value: "3", label: "3 × 3 cm", boxCm: 3, qrMm: 16.5, fontPt: 9.5, padMm: 1.2 },
    { value: "4", label: "4 × 4 cm", boxCm: 4, qrMm: 23, fontPt: 12, padMm: 1.5 },
];

export interface QrStickerItem {
    qrImage: string;
    price: number | string;
    supplierNo: number | string;
    barcode: string;
    productName: string;
}

export function formatShortPrice(price: number | string): string {
    const num = Number(price);
    if (!Number.isFinite(num) || num <= 0) return String(price ?? "");
    if (num >= 1000 && num % 1000 === 0) {
        return `${Math.round(num / 1000)}K`;
    }
    return num.toLocaleString("id-ID");
}

interface SquareQrSizeSelectorProps {
    size: QrStickerSize;
    onChange: (size: QrStickerSize) => void;
}

export function SquareQrSizeSelector({ size, onChange }: SquareQrSizeSelectorProps) {
    return (
        <div className="flex items-center gap-2 no-print">
            <span className="text-sm font-medium text-gray-700">Ukuran Stiker QR:</span>
            <div className="inline-flex rounded-md border border-gray-300 bg-white overflow-hidden">
                {QR_STICKER_SIZES.map((opt) => (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                            size === opt.value
                                ? "bg-blue-600 text-white"
                                : "bg-white text-gray-700 hover:bg-gray-100"
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

interface SquareQrGridProps {
    items: QrStickerItem[];
    size: QrStickerSize;
    registerRef?: (index: number, el: HTMLDivElement | null) => void;
}

export function SquareQrGrid({ items, size, registerRef }: SquareQrGridProps) {
    const cfg = QR_STICKER_SIZES.find((s) => s.value === size) ?? QR_STICKER_SIZES[1];

    useEffect(() => {
        void getStickerFontCss();
    }, []);

    return (
        <div
            className="flex flex-wrap"
            style={{
                gap: 0,
                margin: 0,
                padding: 0,
                alignContent: "flex-start",
            }}
        >
            {items.map((item, idx) => (
                <div
                    key={idx}
                    ref={(el) => registerRef?.(idx, el)}
                    style={{
                        width: `${cfg.boxCm}cm`,
                        height: `${cfg.boxCm}cm`,
                        padding: `${cfg.padMm}mm`,
                        fontFamily: STICKER_FONT_FAMILY,
                        color: "#000000",
                        fontSize: `${cfg.fontPt}pt`,
                        lineHeight: 1.1,
                        boxSizing: "border-box",
                        margin: 0,
                        border: "0.25pt solid #cbd5e1",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        backgroundColor: "#ffffff",
                        overflow: "hidden",
                        pageBreakInside: "avoid",
                        breakInside: "avoid",
                    }}
                >
                    {/* Top: Nama Produk (left) & No Vendor, framed (right) */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: "1px",
                            width: "100%",
                            fontWeight: STICKER_FONT_WEIGHT,
                        }}
                    >
                        <span
                            style={{
                                flex: 1,
                                minWidth: 0,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                            }}
                            title={item.productName}
                        >
                            {item.productName}
                        </span>
                        <span
                            style={{
                                flexShrink: 0,
                                whiteSpace: "nowrap",
                                border: "0.75pt solid #000000",
                                borderRadius: "0.6mm",
                                padding: `0 ${cfg.padMm}mm`,
                                lineHeight: 1.2,
                            }}
                        >
                            {item.supplierNo}
                        </span>
                    </div>

                    {/* Center: QR Code */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flex: 1,
                            minHeight: 0,
                        }}
                    >
                        <img
                            src={`data:image/png;base64,${item.qrImage}`}
                            alt={`QR ${item.barcode}`}
                            style={{
                                width: `${cfg.qrMm}mm`,
                                height: `${cfg.qrMm}mm`,
                                objectFit: "contain",
                                imageRendering: "pixelated",
                            }}
                        />
                    </div>

                    {/* Bottom: Kode Barcode (left) & Harga (right) */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-end",
                            gap: "1px",
                            width: "100%",
                            fontWeight: STICKER_FONT_WEIGHT,
                        }}
                    >
                        <span
                            style={{
                                flex: 1,
                                minWidth: 0,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {item.barcode}
                        </span>
                        <span
                            style={{
                                flexShrink: 0,
                                whiteSpace: "nowrap",
                                fontWeight: STICKER_FONT_WEIGHT,
                            }}
                        >
                            {formatShortPrice(item.price)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}
