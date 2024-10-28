import "../../../../../../../css/custom/multi-barcode-print.css";

export default function Barcode({ product, barcodes }) {
    const formatRupiah = (number) => {
        return `Rp ${parseInt(number, 10).toLocaleString("id-ID")},-`;
    };

    // Function to trigger the print window
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="container mx-auto py-4">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6 print:grid-cols-4">
                {barcodes.map((barcode, index) => (
                    <div key={index} className=" border p-2 text-center">
                        <div className="flex justify-between mb-1">
                            <p className="font-bold text-sm">
                                {formatRupiah(product.selling_price)}
                            </p>
                            <p className="border px-2 rounded-md bg-primary text-white text-sm font-bold">
                                {product.id}
                            </p>
                        </div>
                        <img
                            src={`data:image/png;base64,${barcode}`}
                            alt={`Barcode ${index + 1}`}
                            className="w-full"
                        />
                        <p>{product.barcode}</p>
                        <div className="text-center text-sm">
                            <p className="font-bold">{product.name}</p>
                        </div>
                    </div>
                ))}
            </div>

            <button
                onClick={handlePrint}
                className="mt-6 bg-blue-500 text-white px-4 py-2 rounded-md no-print"
            >
                Print Barcodes
            </button>
        </div>
    );
}
