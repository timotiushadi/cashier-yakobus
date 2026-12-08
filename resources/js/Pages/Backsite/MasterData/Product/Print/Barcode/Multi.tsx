import {
    QrStickerSize,
    SquareQrGrid,
    SquareQrSizeSelector,
} from "@/Components/Barcode/SquareQrSticker";
import { useState } from "react";
import "../../../../../../../css/custom/all-related-product.css";

export default function Barcode({
    product,
    barcodes,
    format = "C128",
    layout = "classic",
}) {
    const [qrSize, setQrSize] = useState<QrStickerSize>("2");
    const isSquareQr = layout === "qr_square" || format === "QRCODE";
    const formatRupiah = (number) => {
        return `${parseInt(number, 10).toLocaleString("id-ID")}`;
    };

    // Function to trigger the print window
    const handlePrint = () => {
        window.print();
    };

    // Function to save as PDF
    const handleSaveAsPDF = () => {
        var tempTitle = document.title;
        document.title =
            "Barcode " +
            "[" +
            product.id +
            "] " +
            product.supplier.name +
            " - " +
            product.name +
            ".pdf";
        window.print();
        document.title = tempTitle;
    };

    return (
        <>
            <div className="flex flex-wrap items-center gap-4 mb-3 no-print">
                <button
                    onClick={handlePrint}
                    className="bg-blue-500 text-white px-4 py-2 rounded-md"
                >
                    Print Barcodes
                </button>
                <button
                    onClick={handleSaveAsPDF}
                    className="bg-green-500 text-white px-4 py-2 rounded-md"
                >
                    Save as PDF
                </button>
                {isSquareQr && (
                    <SquareQrSizeSelector size={qrSize} onChange={setQrSize} />
                )}
            </div>
            {isSquareQr ? (
                <div className="w-full">
                    <SquareQrGrid
                        size={qrSize}
                        items={
                            Array.isArray(barcodes)
                                ? barcodes.map((data) => ({
                                      qrImage: data,
                                      price: product.selling_price,
                                      supplierNo:
                                          product.supplier?.no ??
                                          product.supplier?.id ??
                                          "",
                                      barcode: product.barcode,
                                      productName: product.name,
                                  }))
                                : []
                        }
                    />
                </div>
            ) : (
                <div className="container mx-auto">
                    <div
                        key={product.id}
                        className="supplier-container text-center"
                    >
                        <div className="grid grid-cols-6 print:grid-cols-6 ">
                            {Array.isArray(barcodes) &&
                                barcodes.map((data, index) => (
                                    <div
                                        key={index}
                                        className="barcode-container border border-black px-1 text-center text-[7pt]"
                                    >
                                        <div className="flex justify-between items-center mb-0.5">
                                            <div className="font-bold">
                                                {Math.round(
                                                    product.selling_price / 1000,
                                                ) + "K"}
                                            </div>
                                            <div>{product.barcode}</div>
                                        </div>
                                        <img
                                            src={`data:image/png;base64,${data}`}
                                            alt={`Barcode ${index + 1}`}
                                            className="w-full h-[12px] mx-auto"
                                        />
                                        <div className="w-full flex justify-between gap-0.5 items-center mt-0.5 mb-0.5 font-bold">
                                            <div className="tracking-tighter truncate ...">
                                                {product.name}
                                            </div>
                                            <div className="">
                                                {product.supplier.id}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
