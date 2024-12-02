export default function SummaryCard({ data }) {
    console.log("Data SummaryCard: ", data);

    const calculateTotal = (transactions, key) => {
        return transactions.reduce((total, transaction) => {
            const payment = transaction.selling_payment || {}; // Handle null safely
            return total + parseFloat(payment[key] || "0");
        }, 0);
    };

    return (
        <div className="w-full bg-gray-100 p-4 rounded-lg">
            <h4 className="text-lg font-semibold mb-2">Session Summary</h4>
            <p>
                <strong>Total Transactions:</strong> {data.length}
            </p>
            <p>
                <strong>Total Sales Amount:</strong>{" "}
                {calculateTotal(data, "amount").toLocaleString("id-ID", {
                    style: "currency",
                    currency: "IDR",
                })}
            </p>
            <p>
                <strong>Total Refunds:</strong>{" "}
                {calculateTotal(data, "refund").toLocaleString("id-ID", {
                    style: "currency",
                    currency: "IDR",
                })}
            </p>
        </div>
    );
}
