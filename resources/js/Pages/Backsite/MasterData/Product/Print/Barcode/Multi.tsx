import "../../../../../../../css/custom/all-related-product.css";

export default function Barcode({ product, barcodes }) {
    console.log("Product", product);
    console.log("Barcodes", barcodes);
    const formatRupiah = (number) => {
        return `${parseInt(number, 10).toLocaleString("id-ID")},-`;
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
            <div className="flex space-x-4 no-print">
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
            <div className="container mx-auto">
                <div
                    key={product.id}
                    className="supplier-container text-center"
                >
                    <div className="grid grid-cols-5 print:grid-cols-5">
                        {Array.isArray(barcodes) &&
                            barcodes.map((data, index) => (
                                <div
                                    key={index}
                                    className="barcode-container border border-black px-1 text-center text-[8pt]"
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
                                        src={`data:image/png;base64,${data}`}
                                        alt={`Barcode ${index + 1}`}
                                        className="w-full h-[12px] mx-auto"
                                    />
                                    <div className="w-full flex justify-between gap-0.5 items-center mt-0.5 mb-0.5">
                                        <div className="font-bold tracking-tighter truncate ...">
                                            {product.name}
                                        </div>
                                        <div className="font-bold">
                                            {product.supplier.id}
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </>
    );
}
