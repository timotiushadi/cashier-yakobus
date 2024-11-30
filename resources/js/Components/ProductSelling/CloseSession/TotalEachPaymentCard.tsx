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
            const { payment_method, amount, refund } =
                transaction.selling_payment;

            // Ensure the amount and refund are parsed as numbers
            const totalAmount = parseFloat(amount || "0");
            const totalRefund = parseFloat(refund || "0");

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
    ); // Explicitly cast the initial value to the defined type

    return (
        <div className="bg-slate-700 w-full text-white p-4 rounded-lg">
            <h4 className="text-lg font-bold mb-2">Total by Payment Method</h4>
            {Object.entries(paymentSummary).map(
                ([method, { total, refund }]) => (
                    <div key={method} className="mb-2">
                        <p>
                            <strong>{method}:</strong>{" "}
                            {new Intl.NumberFormat("id-ID", {
                                style: "currency",
                                currency: "IDR",
                            }).format(total)}
                        </p>
                        <p className="text-sm text-red-300">
                            Refund:{" "}
                            {new Intl.NumberFormat("id-ID", {
                                style: "currency",
                                currency: "IDR",
                            }).format(refund)}
                        </p>
                    </div>
                ),
            )}
        </div>
    );
}
