interface PaymentSummary {
    [paymentMethod: string]: {
        total: number;
        refund: number;
    };
}

export default function TotalEachPaymentCard({
    transactions,
}: {
    transactions: any[];
}) {
    // Calculate totals for each payment method
    const paymentSummary: PaymentSummary = transactions.reduce(
        (summary, transaction) => {
            const payment = transaction.selling_payment || {};
            const payment_method = payment.payment_method || "Unknown";
            const totalAmount = parseFloat(payment.amount || "0");
            const totalRefund = parseFloat(payment.refund || "0");

            // Initialize the payment method key if it doesn't exist
            if (!summary[payment_method]) {
                summary[payment_method] = { total: 0, refund: 0 };
            }

            // Update the total and refund for the payment method
            summary[payment_method].total += totalAmount;
            summary[payment_method].refund += totalRefund;

            return summary;
        },
        {} as PaymentSummary,
    );

    return (
        <div className="bg-slate-700 w-full text-white p-4 rounded-lg">
            <h4 className="text-lg font-bold mb-2">Total by Payment Method</h4>
            {Object.entries(paymentSummary).map(
                ([method, { total, refund }]) => (
                    <div key={method}>
                        <div className="flex justify-between">
                            <strong>{method}:</strong>{" "}
                            {new Intl.NumberFormat("id-ID", {
                                style: "currency",
                                currency: "IDR",
                            }).format(total)}
                        </div>
                        {/* If method === cash/tunai render below */}
                        {method === "Cash/Tunai" && (
                            <div className="flex justify-between w-full text-sm text-red-400">
                                <div>Refund:</div>
                                {new Intl.NumberFormat("id-ID", {
                                    style: "currency",
                                    currency: "IDR",
                                }).format(refund)}
                            </div>
                        )}
                    </div>
                ),
            )}
        </div>
    );
}
