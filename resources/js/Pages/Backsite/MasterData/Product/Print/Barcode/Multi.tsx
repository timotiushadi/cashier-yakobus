import { useRef } from "react";
import "../../../../../../../css/custom/multi-barcode-print.css";

export default function Barcode({ product, barcodes }) {
    console.log(product);
    const barcodeContainerRef = useRef(null);
    const formatRupiah = (number) => {
        return `Rp ${parseInt(number, 10).toLocaleString("id-ID")},-`;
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
            " " +
            product.name +
            ".pdf";
        window.print();
        document.title = tempTitle;
    };

    return (
        <div className="container mx-auto py-4">
            <div
                ref={barcodeContainerRef}
                className="grid grid-cols-5 print:grid-cols-5 gap-1"
            >
                {barcodes.map((barcode, index) => (
                    <div
                        key={index}
                        className="barcode-container border-2 rounded-md p-2 text-center"
                    >
                        <div className="flex justify-between mb-1">
                            <p className="font-bold text-sm">
                                {formatRupiah(product.selling_price)}
                            </p>
                            <p className="border px-1.5 rounded-md bg-primary text-white text-xs font-bold">
                                {product.supplier.id}
                            </p>
                        </div>
                        <img
                            src={`data:image/png;base64,${barcode}`}
                            alt={`Barcode ${index + 1}`}
                            className="w-full h-6"
                        />
                        <div className="flex justify-between text-xs/4 gap-2">
                            <p>{product.barcode}</p>
                            <p className="font-bold tracking-tighter truncate ...">
                                {product.name}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex space-x-4 mt-6 no-print">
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
            </div>
        </div>
    );
}
