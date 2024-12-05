export default function SessionHistoryCard({ data }) {
    return (
        <div className="bg-slate-600 rounded-lg min-w-64 border p-4 space-y-2">
            {/* Transaction Info */}
            <div className="flex justify-between items-center gap-2">
                <div className="text-white p-2 border rounded-lg">
                    <strong>ID:</strong> {data.id}
                </div>
                <div className="text-white p-2 border rounded-lg">
                    <strong>Date:</strong>{" "}
                    {new Date(data.created_at).toLocaleString("id-ID")}
                </div>
            </div>

            {/* Product Transactions */}
            <div className="text-white p-2 border rounded-lg">
                <strong>Products Sold:</strong>
                <ul className="list-disc list-inside mt-2 space-y-2 h-36 max-h-36 overflow-y-auto">
                    {data.product.map((product) => {
                        const transaction =
                            data.product_selling_transaction.find(
                                (t) => t.product_id === product.id,
                            );
                        return (
                            <li key={product.id}>
                                {product.name} -{" "}
                                <span className="font-bold">
                                    {transaction
                                        ? parseInt(transaction.quantity, 10)
                                        : 0}
                                </span>{" "}
                                pcs
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Payment Info */}
            <div className="text-white p-2 border rounded-lg">
                <strong>Payment:</strong>
                <div className="mt-2">
                    <p>
                        <strong>Method:</strong>{" "}
                        {data.selling_payment.payment_method}
                    </p>
                    <p>
                        <strong>Amount:</strong>{" "}
                        {formatRupiah(data.selling_payment.amount)}
                    </p>
                    <p>
                        <strong>Amount Received:</strong>{" "}
                        {formatRupiah(data.selling_payment.amount_received)}
                    </p>
                    {parseFloat(data.selling_payment.refund) > 0 && (
                        <p className="text-red-400">
                            <strong>Refund:</strong>{" "}
                            {formatRupiah(data.selling_payment.refund)}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    })
        .format(value)
        .replace(/,00$/, ",-");
}
