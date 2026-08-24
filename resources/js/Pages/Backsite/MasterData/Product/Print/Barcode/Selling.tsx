import { saveAs } from "file-saver";
import * as htmlToImage from "html-to-image";
import JSZip from "jszip";
import { useRef } from "react";
import "../../../../../../../css/custom/all-related-product.css";

type Product = {
    product: string;
    selling_price: number | string;
    barcode: string;
    barcode_image: string;
    supplier_no: string;
};

type Barcodes = {
    [supplierId: string]: Product[];
};

interface SellingProps {
    barcodes: Barcodes;
    month: string;
}

export default function Selling({ barcodes, month }: SellingProps) {
    console.log(barcodes);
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
            const supplierNo = products[0]?.supplier_no ?? supplierId;
            const folder = zip.folder(`Supplier_${supplierNo}`);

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
            const supplierNo = products[0]?.supplier_no ?? supplierId;
            const folder = zip.folder(`Supplier_${supplierNo}`);
            console.log("Product:", products);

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
            </div>
            <div
                className="container supplier-container flex flex-col justify-start bg-white mx-auto [width:210mm] [min-height:297mm]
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
                                <div className="grid grid-cols-7 print:grid-cols-7 ">
                                    {Array.isArray(products) &&
                                        products.map((product, idx) => (
                                            <div
                                                key={idx}
                                                ref={(el) =>
                                                    (productRefs.current[
                                                        `${supplierId}-${idx}`
                                                    ] = el)
                                                }
                                                className="barcode-container flex flex-row gap-0.5 border border-black px-1 bg-white shadow-sm print:shadow-none w-fit text-[7pt] mx-auto leading-none tracking-tighter"
                                            >
                                                <div className="py-1">
                                                    {/* Harga */}
                                                    <div className="flex flex-col gap-0.5">
                                                        <div className="flex justify-between">
                                                            {/* Barcode number */}
                                                            <div className="text-gray-800 font-bold text-start tracking-normal">
                                                                {
                                                                    product.barcode
                                                                }
                                                            </div>
                                                        </div>

                                                        <div className="text-start w-14 truncate">
                                                            {product.product}
                                                        </div>

                                                        <div className="flex justify-between flex-row text-start font-bold text-black text-[9pt] items-center">
                                                            <div>
                                                                {Math.round(
                                                                    (Number(
                                                                        product.selling_price,
                                                                    ) || 0) /
                                                                        1000,
                                                                ) + "K"}
                                                            </div>

                                                            <div className="text-gray-500 text-[7pt]">
                                                                {`${product.supplier_no}/${month}`}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* QR or Barcode image */}
                                                <img
                                                    src={`data:image/png;base64,${product.barcode_image}`}
                                                    alt={`Barcode ${idx + 1}`}
                                                    className="w-[40px] h-[40px] mx-auto my-auto object-contain p-1"
                                                />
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
