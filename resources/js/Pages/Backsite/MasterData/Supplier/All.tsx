import "../../../../../css/custom/all-related-product.css";

export default function Barcode({ barcodes, total_products }) {
    const formatRupiah = (number) => {
        return `Rp ${parseInt(number, 10).toLocaleString("id-ID")},-`;
    };

    // Function to trigger the print window
    const handlePrint = () => {
        window.print();
    };

    // console.dir(barcodes);

    return (
        <>
            <div className="flex space-x-4 mt-6 no-print">
                <button
                    onClick={handlePrint}
                    className="bg-blue-500 text-white px-4 py-2 rounded-md"
                >
                    Print Barcodes
                </button>
                <div className="no-print">Total Product: {total_products}</div>
            </div>
            <div className="container mx-auto py-4">
                {barcodes &&
                    typeof barcodes === "object" &&
                    Object.entries(barcodes).map(
                        ([supplierId, products], index) => (
                            <div
                                key={supplierId}
                                className="supplier-container text-center"
                            >
                                <div className="grid grid-cols-5 print:grid-cols-5">
                                    {Array.isArray(products) &&
                                        products.map((product, idx) => (
                                            <div
                                                key={idx}
                                                className="barcode-container border border-black p-2 text-center"
                                            >
                                                <div className="flex justify-between mb-1">
                                                    <p className="font-bold text-sm">
                                                        {formatRupiah(
                                                            product.selling_price,
                                                        )}
                                                    </p>
                                                    <p className="border-2 border-solid border-black px-1.5 rounded-md text-xs font-bold">
                                                        {supplierId}
                                                    </p>
                                                </div>
                                                <img
                                                    src={`data:image/png;base64,${product.barcode_image}`}
                                                    alt={`Barcode ${idx + 1}`}
                                                    className="w-full h-6"
                                                />
                                                <div className="flex justify-between text-xs/4 gap-2">
                                                    <p>{product.barcode}</p>
                                                    <p className="font-bold tracking-tighter truncate ...">
                                                        {product.product}
                                                    </p>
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
