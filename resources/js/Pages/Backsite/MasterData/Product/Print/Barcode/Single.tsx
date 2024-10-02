export default function ProductBarcode({ product, barcodes }) {
    const formatRupiah = (number) => {
        return `Rp ${parseInt(number, 10).toLocaleString("id-ID")},-`;
    };

    // Function to trigger the print window
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="container mx-auto py-10">
            <p>Supplier: {product.supplier.name}</p>
            <h1 className="text-lg font-bold">{product.name}</h1>
            <p>Selling Price: {formatRupiah(product.selling_price)}</p>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6 print:grid-cols-4">
                <div key={product.id} className="border p-4 text-center">
                    <img
                        src={`data:image/png;base64,${barcodes}`}
                        alt={`Barcode ${product.id + 1}`}
                        className="mb-2"
                    />
                    <p>{product.barcode}</p>
                </div>
            </div>

            <button
                onClick={handlePrint}
                className="mt-6 bg-blue-500 text-white px-4 py-2 rounded-md"
            >
                Print Barcodes
            </button>
        </div>
    );
}
