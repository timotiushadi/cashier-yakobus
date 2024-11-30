export default function CloseSessionCard({ transaction }) {
    return (
        <div key={transaction.id} className="p-4 border rounded-lg max-w-64">
            {/* Transaction ID */}
            <div className="flex justify-between">
                <span className="font-bold">{transaction.id}</span>
                <span>
                    {new Date(transaction.created_at).toLocaleString("id-ID")}
                </span>
            </div>

            {/* Products List */}
            <div>
                <strong>Products:</strong>
                <ul>
                    {transaction.product.map((product) => {
                        const relatedTransaction =
                            transaction.product_selling_transaction.find(
                                (t) => t.product_id === product.id,
                            );
                        return (
                            <li
                                key={product.id}
                                className="flex justify-between"
                            >
                                <span className="max-w-28 truncate">
                                    {product.name}
                                </span>
                                <span>{relatedTransaction?.quantity} Pcs</span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Payment Details */}
            <div className="mt-2 w-48">
                <strong>Payment:</strong>
                <div className="flex justify-between">
                    <span>Method:</span>
                    <span className="font-bold">
                        {transaction.selling_payment.payment_method}
                    </span>
                </div>
                <div className="flex justify-between ">
                    <span>Amount:</span>
                    <span>
                        {parseFloat(
                            transaction.selling_payment.amount,
                        ).toLocaleString("id-ID", {
                            style: "currency",
                            currency: "IDR",
                        })}
                    </span>
                </div>
                <div className="flex justify-between ">
                    <span>Received:</span>
                    <span>
                        {parseFloat(
                            transaction.selling_payment.amount_received,
                        ).toLocaleString("id-ID", {
                            style: "currency",
                            currency: "IDR",
                        })}
                    </span>
                </div>
                {parseFloat(transaction.selling_payment.refund) > 0 && (
                    <div className="flex justify-between">
                        <span className="">Refund:</span>
                        <span>
                            {parseFloat(
                                transaction.selling_payment.refund,
                            ).toLocaleString("id-ID", {
                                style: "currency",
                                currency: "IDR",
                            })}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
