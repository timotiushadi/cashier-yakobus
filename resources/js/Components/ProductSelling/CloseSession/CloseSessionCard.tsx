export default function CloseSessionCard({ transaction }) {
    if (!transaction) {
        return (
            <div className="p-4 border rounded-lg max-w-64">
                No transaction data available.
            </div>
        );
    }

    return (
        <div key={transaction.id} className="p-4 border rounded-lg">
            <div>
                {/* Transaction ID */}
                <div className="flex justify-between">
                    <span className="font-bold">{transaction.id ?? "N/A"}</span>
                    <span>
                        {transaction.created_at
                            ? new Date(transaction.created_at).toLocaleString(
                                  "id-ID",
                              )
                            : "N/A"}
                    </span>
                </div>

                {/* Products List */}
                <div>
                    <strong>Products:</strong>
                    <ul className="h-20 overflow-y-auto">
                        {transaction.product?.length > 0 ? (
                            transaction.product.map((product) => {
                                const relatedTransaction =
                                    transaction.product_selling_transaction?.find(
                                        (t) => t.product_id === product.id,
                                    );
                                return (
                                    <li
                                        key={product.id}
                                        className="flex justify-between"
                                    >
                                        <span className="max-w-28 truncate">
                                            {product.name ?? "Unknown Product"}
                                        </span>
                                        <span>
                                            {relatedTransaction?.quantity ?? 0}{" "}
                                            Pcs
                                        </span>
                                    </li>
                                );
                            })
                        ) : (
                            <li>No products available</li>
                        )}
                    </ul>
                </div>

                {/* Payment Details */}
                <div className="mt-2 w-48">
                    <strong>Payment:</strong>
                    <div className="flex justify-between">
                        <span>Method:</span>
                        <span className="font-bold">
                            {transaction.selling_payment?.payment_method ??
                                "N/A"}
                        </span>
                    </div>
                    <div className="flex justify-between ">
                        <span>Amount:</span>
                        <span>
                            {transaction.selling_payment?.amount
                                ? parseFloat(
                                      transaction.selling_payment.amount,
                                  ).toLocaleString("id-ID", {
                                      style: "currency",
                                      currency: "IDR",
                                  })
                                : "N/A"}
                        </span>
                    </div>
                    <div className="flex justify-between ">
                        <span>Received:</span>
                        <span>
                            {transaction.selling_payment?.amount_received
                                ? parseFloat(
                                      transaction.selling_payment
                                          .amount_received,
                                  ).toLocaleString("id-ID", {
                                      style: "currency",
                                      currency: "IDR",
                                  })
                                : "N/A"}
                        </span>
                    </div>
                    {parseFloat(transaction.selling_payment?.refund ?? 0) >
                        0 && (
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
        </div>
    );
}
