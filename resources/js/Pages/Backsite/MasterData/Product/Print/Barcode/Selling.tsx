import * as htmlToImage from "html-to-image";
import { useRef } from "react";
import "../../../../../../../css/custom/all-related-product.css";

export default function Selling({
    barcodes,
    total_products,
    not_selling,
    month,
}) {
    const formatRupiah = (number) => {
        return `${parseInt(number, 10).toLocaleString("id-ID")},-`;
    };

    // Store refs for each barcode card
    const productRefs = useRef({});

    // 🧾 Export each barcode as a high-quality PNG
    const exportBarcodesAsPng = async () => {
        if (!barcodes) return;

        for (const [supplierId, products] of Object.entries(barcodes)) {
            for (let i = 0; i < products.length; i++) {
                const refKey = `${supplierId}-${i}`;
                const node = productRefs.current[refKey];
                if (!node) continue;

                try {
                    const dataUrl = await htmlToImage.toPng(node, {
                        quality: 1, // Max image quality
                        pixelRatio: 10, // 3x DPI for sharp results
                        backgroundColor: "#ffffff",
                        cacheBust: true,
                        skipFonts: true,
                    });

                    const link = document.createElement("a");
                    link.download = `${products[i].product}_${supplierId}.png`;
                    link.href = dataUrl;
                    link.click();
                } catch (err) {
                    console.error(
                        `Error exporting ${products[i].product}`,
                        err,
                    );
                }
            }
        }
    };

    // Function to trigger the print window
    const handlePrint = () => {
        window.print();
    };

    // console.dir(barcodes);

    return (
        <>
            <div className="flex space-x-4 no-print">
                <button
                    onClick={handlePrint}
                    className="bg-blue-500 text-white px-4 py-2 rounded-md"
                >
                    Print Barcodes
                </button>
                <button
                    onClick={exportBarcodesAsPng}
                    className="bg-green-500 text-white px-4 py-2 rounded-md"
                >
                    Export as PNG
                </button>
                <div className="no-print">Total Product: {total_products}</div>
                <div className="no-print">Not Selling: {not_selling}</div>
            </div>
            <div className="container mx-auto">
                {barcodes &&
                    typeof barcodes === "object" &&
                    Object.entries(barcodes).map(
                        ([supplierId, products], index) => (
                            <div
                                key={supplierId}
                                className="supplier-container text-center"
                            >
                                <div className="grid grid-cols-6 print:grid-cols-6">
                                    {Array.isArray(products) &&
                                        products.map((product, idx) => (
                                            <div
                                                key={idx}
                                                ref={(el) =>
                                                    (productRefs.current[
                                                        `${supplierId}-${idx}`
                                                    ] = el)
                                                }
                                                className="barcode-container border border-black px-1 py-0.5 text-center bg-white"
                                                style={{
                                                    fontFamily:
                                                        "Arial, sans-serif",
                                                    fontSize: "8pt",
                                                    color: "#000",
                                                }}
                                            >
                                                <div className="flex justify-between items-center mb-0.5">
                                                    <div className="font-bold">
                                                        {formatRupiah(
                                                            product.selling_price,
                                                        )}
                                                    </div>
                                                    <div>{product.barcode}</div>
                                                </div>
                                                <img
                                                    src={`data:image/png;base64,${product.barcode_image}`}
                                                    alt={`Barcode ${idx + 1}`}
                                                    className="w-full h-[12px] mx-auto"
                                                />
                                                <div className="w-full flex justify-between gap-0.5 items-center mt-0.5">
                                                    <div className="font-bold tracking-tighter truncate ...">
                                                        {product.product}
                                                    </div>
                                                    <div>
                                                        {supplierId}/{month}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        ),
                    )}
            </div>
        </>
    );
}
