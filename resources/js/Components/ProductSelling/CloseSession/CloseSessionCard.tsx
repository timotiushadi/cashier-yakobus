import { Button } from "@/Components/ui/button";

export default function CloseSessionCard({ transaction }) {
    if (!transaction) {
        return (
            <div className="p-4 border rounded-lg max-w-64">
                No transaction data available.
            </div>
        );
    }

    return (
        <div
            key={transaction.id}
            className="p-4 border rounded-lg bg-slate-600 text-white text-sm min-w-64"
        >
            <div className="space-y-2">
                {/* Transaction ID */}
                <div className="flex justify-between gap-2">
                    <div className="border border-white rounded-md p-2 font-bold">
                        ID: {transaction.id ?? "N/A"}
                    </div>
                    <div className="border border-white rounded-md p-2">
                        {transaction.created_at
                            ? new Date(transaction.created_at).toLocaleString(
                                  "id-ID",
                              )
                            : "N/A"}
                    </div>
                </div>

                {/* Products List */}
                <div className="mt-2 border border-white rounded-md p-1">
                    <strong>Products:</strong>
                    <ul className="h-20 overflow-y-auto list-disc list-inside">
                        {transaction.product?.length > 0 ? (
                            transaction.product.map((product) => {
                                // Find the related transaction
                                const relatedTransaction =
                                    transaction.product_selling_transaction?.find(
                                        (t) =>
                                            String(t.product_id) ===
                                            String(product.id),
                                    );
                                // Safely extract and convert the quantity
                                const quantity = relatedTransaction
                                    ? parseInt(relatedTransaction.quantity, 10)
                                    : 0;

                                return (
                                    <li key={product.id}>
                                        <span className="max-w-28">
                                            {product.name ?? "Unknown Product"}
                                        </span>
                                        {" - "}
                                        <span className="font-bold">
                                            {quantity}
                                        </span>
                                        {" Pcs"}
                                    </li>
                                );
                            })
                        ) : (
                            <li>No products available</li>
                        )}
                    </ul>
                </div>

                {/* Payment Details */}
                <div className="mt-2 border border-white rounded-md p-2 w-full h-32">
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
                        <div className="flex justify-between text-red-400">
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
                <div className="border border-white p-2 rounded-lg">
                    <a
                        href={route(
                            "backsite.transaction.selling.product.print",
                            transaction.id,
                        )}
                        target="_blank"
                    >
                        <Button className="bg-white text-black p-2 rounded-lg w-full hover:text-white">
                            Print
                        </Button>
                    </a>
                </div>
            </div>
        </div>
    );
}
