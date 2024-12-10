import { Button } from "@/Components/ui/button";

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
                <ul className="list-disc list-inside mt-2 h-20 overflow-y-auto">
                    {data.product.map((product) => {
                        const transaction =
                            data.product_selling_transaction.find(
                                (t) =>
                                    String(t.product_id) === String(product.id),
                            );
                        // Safely extract and convert the quantity
                        const quantity = transaction
                            ? parseInt(transaction.quantity, 10)
                            : 0;
                        return (
                            <li key={product.id}>
                                {product.name} -{" "}
                                <span className="font-bold">{quantity}</span>
                                {" Pcs"}
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Payment Info */}
            <div className="text-white p-2 border rounded-lg h-32">
                <strong>Payment:</strong>
                <div className="mt-2">
                    <div className="flex justify-between font-bold">
                        <div>Method:</div>
                        <div>{data.selling_payment.payment_method}</div>
                    </div>
                    <div className="flex justify-between">
                        <strong>Amount:</strong>
                        {formatRupiah(data.selling_payment.amount)}
                    </div>
                    <div className="flex justify-between">
                        <strong>Amount Received:</strong>
                        {formatRupiah(data.selling_payment.amount_received)}
                    </div>
                    {parseFloat(data.selling_payment.refund) > 0 && (
                        <div className="flex justify-between text-red-400">
                            <strong>Refund:</strong>
                            {formatRupiah(data.selling_payment.refund)}
                        </div>
                    )}
                </div>
            </div>

            {/* Print */}
            <div className="text-white p-2 border rounded-lg">
                <a
                    href={route(
                        "backsite.transaction.selling.product.print",
                        data.id,
                    )}
                    target="_blank"
                >
                    <Button className="bg-white text-black p-2 rounded-lg w-full hover:text-white">
                        Print
                    </Button>
                </a>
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
