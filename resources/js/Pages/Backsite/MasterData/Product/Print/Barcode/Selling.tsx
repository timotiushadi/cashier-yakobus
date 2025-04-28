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
