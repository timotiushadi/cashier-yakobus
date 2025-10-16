import { saveAs } from "file-saver";
import * as htmlToImage from "html-to-image";
import JSZip from "jszip";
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

    // 🧾 Export each supplier's products as ZIP
    const exportBarcodesAsZip = async () => {
        if (!barcodes) return;

        await document.fonts.ready; // ensure fonts like Roboto are loaded

        for (const [supplierId, products] of Object.entries(barcodes)) {
            const zip = new JSZip();
            const folder = zip.folder(`Supplier_${supplierId}`);

            for (let i = 0; i < products.length; i++) {
                const refKey = `${supplierId}-${i}`;
                const node = productRefs.current[refKey];
                if (!node) continue;

                try {
                    const dataUrl = await htmlToImage.toPng(node, {
                        quality: 1,
                        pixelRatio: 3,
                        backgroundColor: "#ffffff",
                        cacheBust: true,
                        skipFonts: true,
                    });

                    // Convert base64 to Blob and add to ZIP
                    const base64Data = dataUrl.split(",")[1];
                    folder.file(`${products[i].product}.png`, base64Data, {
                        base64: true,
                    });

                    // optional small delay for stability on large batches
                    await new Promise((r) => setTimeout(r, 100));
                } catch (err) {
                    console.error(
                        `Error exporting ${products[i].product}`,
                        err,
                    );
                }
            }

            // Generate and download ZIP for this supplier
            const content = await zip.generateAsync({ type: "blob" });
            saveAs(content, `Supplier_${supplierId}_${month}.zip`);
        }
    };

    // 🧾 Export ALL suppliers into one ZIP
    const exportAllSuppliersAsZip = async () => {
        if (!barcodes) return;

        await document.fonts.ready; // Wait until Roboto is loaded

        const zip = new JSZip();

        for (const [supplierId, products] of Object.entries(barcodes)) {
            const folder = zip.folder(`Supplier_${supplierId}`);

            for (let i = 0; i < products.length; i++) {
                const refKey = `${supplierId}-${i}`;
                const node = productRefs.current[refKey];
                if (!node) continue;

                try {
                    const dataUrl = await htmlToImage.toPng(node, {
                        quality: 1,
                        pixelRatio: 3,
                        backgroundColor: "#ffffff",
                        cacheBust: true,
                        skipFonts: true, // ✅ prevents Roboto CORS issue
                    });

                    // Convert base64 to binary and add to ZIP
                    const base64Data = dataUrl.split(",")[1];
                    folder.file(`${products[i].product}.png`, base64Data, {
                        base64: true,
                    });

                    // optional small delay for stability on large batches
                    await new Promise((r) => setTimeout(r, 100));
                } catch (err) {
                    console.error(
                        `Error exporting ${products[i].product}`,
                        err,
                    );
                }
            }
        }

        // Generate single ZIP for all suppliers
        const zipName = `All_Suppliers_${month}.zip`;
        const content = await zip.generateAsync({ type: "blob" });
        saveAs(content, zipName);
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
                <button
                    onClick={exportBarcodesAsZip}
                    className="bg-green-500 text-white px-4 py-2 rounded-md"
                >
                    Export ZIP (Per Supplier)
                </button>
                <button
                    onClick={exportAllSuppliersAsZip}
                    className="bg-green-500 text-white px-4 py-2 rounded-md"
                >
                    Export All as ZIP
                </button>
                <div className="no-print">Total Product: {total_products}</div>
                <div className="no-print">Not Selling: {not_selling}</div>
            </div>
            <div
                className="container supplier-container text-center
          flex flex-col justify-start
          bg-white mx-auto my-4
          [width:210mm] [min-height:297mm] [padding:10mm]
          print:page-break-before-always print:page-break-after-always"
            >
                {barcodes &&
                    typeof barcodes === "object" &&
                    Object.entries(barcodes).map(
                        ([supplierId, products], index) => (
                            <div
                                key={supplierId}
                                className="supplier-container text-center "
                            >
                                <div className="grid grid-cols-6 print:grid-cols-6 ">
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
