import React from "react";

export type QrStickerSize = "1.5" | "2" | "3" | "4";

export const QR_STICKER_SIZES: {
    value: QrStickerSize;
    label: string;
    boxCm: number;
    qrMm: number;
    fontPt: number;
    padMm: number;
}[] = [
    { value: "1.5", label: "1.5 × 1.5 cm", boxCm: 1.5, qrMm: 7.5, fontPt: 4.5, padMm: 0.5 },
    { value: "2", label: "2 × 2 cm", boxCm: 2, qrMm: 10.5, fontPt: 5.5, padMm: 0.8 },
    { value: "3", label: "3 × 3 cm", boxCm: 3, qrMm: 16.5, fontPt: 7, padMm: 1.2 },
    { value: "4", label: "4 × 4 cm", boxCm: 4, qrMm: 23, fontPt: 8.5, padMm: 1.5 },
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
}

export function SquareQrGrid({ items, size }: SquareQrGridProps) {
    const cfg = QR_STICKER_SIZES.find((s) => s.value === size) ?? QR_STICKER_SIZES[1];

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
                    style={{
                        width: `${cfg.boxCm}cm`,
                        height: `${cfg.boxCm}cm`,
                        padding: `${cfg.padMm}mm`,
                        fontSize: `${cfg.fontPt}pt`,
                        lineHeight: 1.05,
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
                    {/* Top corners: Harga (left) & No Vendor (right) */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            width: "100%",
                            fontWeight: 700,
                        }}
                    >
                        <span style={{ whiteSpace: "nowrap" }}>
                            {formatShortPrice(item.price)}
                        </span>
                        <span style={{ whiteSpace: "nowrap" }}>
                            No.{item.supplierNo}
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

                    {/* Bottom corners: Kode Barcode (left) & Nama Produk (right) */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-end",
                            gap: "1px",
                            width: "100%",
                            fontWeight: 600,
                        }}
                    >
                        <span style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
                            {item.barcode}
                        </span>
                        <span
                            style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                textAlign: "right",
                                maxWidth: "60%",
                            }}
                            title={item.productName}
                        >
                            {item.productName}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}
