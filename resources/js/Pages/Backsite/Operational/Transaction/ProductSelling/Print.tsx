import qz from "qz-tray";
import { useState } from "react";
import "../../../../../../css/custom/receipt.css";

export default function PrintReceipt({ transaction }) {
    console.log(transaction);
    const [data, setData] = useState({
        relatedProducts: transaction.product,
        relatedPayment: transaction.selling_payment,
    });

    // useEffect(() => {
    //     // Connect to QZ Tray when the component loads
    //     qz.websocket
    //         .connect()
    //         .then(() => {
    //             console.log("Connected to QZ Tray");
    //         })
    //         .catch((err) => {
    //             console.error("Failed to connect to QZ Tray", err);
    //         });

    //     // Cleanup: Disconnect QZ Tray on component unmount
    //     return () => {
    //         qz.websocket
    //             .disconnect()
    //             .then(() => {
    //                 console.log("Disconnected from QZ Tray");
    //             })
    //             .catch((err) => {
    //                 console.error("Failed to disconnect", err);
    //             });
    //     };
    // }, []);

    // make function to format date to 05 oktober 2024 in indonesian format
    const formatDate = (date: string | number | Date) => {
        if (!date) {
            return "Invalid date";
        }
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "long",
            day: "numeric",
        };
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
            return "Invalid date";
        }
        return parsedDate.toLocaleDateString("id-ID", options);
    };

    const printReceipt = () => {
        // Find printer and send the print job
        qz.printers
            .find("80mm Series Printer")
            .then((printer) => {
                const config = qz.configs.create(printer); // Printer config

                const data = [
                    {
                        type: "raw",
                        format: "plain",
                        options: { language: "ESCPOS", dotDensity: "double" },
                    },
                ];

                return qz.print(config, data); // Send the print job
            })
            .then(() => {
                console.log("Print job sent successfully!");
            })
            .catch((err) => {
                console.error("Failed to print", err);
            });
    };

    return (
        <div className="container mx-auto py-4">
            <div className="w-[80mm] mx-auto border p-2 pb-4">
                <div className="text-center">
                    <p className="text-lg font-bold">Cafe Yakobus</p>
                    <p className="text-sm">Puri Widya Kencana Blok</p>
                    <p className="text-sm">LL01-06</p>
                    <p className="text-sm">Citraland, Surabaya</p>
                </div>
                <div className="flex justify-between">
                    <p className="text-sm">
                        Operator: {transaction.user?.name}
                    </p>
                    <p className="text-sm">
                        {formatDate(transaction.created_at)}
                    </p>
                </div>
                <div className="flex flex-col my-4 space-y-2">
                    {/* Header for item list */}
                    <div className="flex justify-between font-bold text-sm border-b pb-2">
                        <h1 className="flex-1">Item</h1>
                        <h1 className="flex-1 text-center">Quantity</h1>
                        <h1 className="flex-1 text-right">Price</h1>
                    </div>

                    {/* Iterate each product in transaction */}
                    {transaction.product_selling_transaction?.map(
                        (transaction, index) => (
                            <div
                                key={index}
                                className="flex justify-between items-center text-sm"
                            >
                                <span className="flex-1">
                                    {data.relatedProducts[index].name}
                                </span>
                                <span className="flex-1 text-right ">
                                    {transaction.quantity}
                                </span>
                                <span className="flex-1 text-right ml-4">
                                    Rp
                                </span>
                                <span className="flex-1 text-right">
                                    {data.relatedProducts[index].selling_price}
                                </span>
                            </div>
                        ),
                    )}
                    <div
                        className="font-bold text-sm border-t pt-2
                    "
                    >
                        <div className="flex justify-between items-center text-sm font-bold mt-4 border-t pt-2">
                            <h1>Total</h1>
                            <h1>Rp {transaction.selling_payment.amount}</h1>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <h1>Paid</h1>
                            <h1>
                                Rp {transaction.selling_payment.amount_received}
                            </h1>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <h1>Refund</h1>
                            <div className="flex items-center">
                                <span className="mr-1">Rp</span>
                                <h1>{transaction.selling_payment.refund}</h1>
                            </div>
                        </div>
                    </div>
                    <div className="text-center font-medium text-sm pt-2">
                        <p>
                            Terima kasih telah berbelanja di <br />
                            Cafe St. Yakobus
                        </p>
                    </div>
                </div>
            </div>
            <button
                onClick={printReceipt}
                className="mt-6 bg-blue-500 text-white px-4 py-2 rounded-md no-print"
            >
                Print Barcodes
            </button>
        </div>
    );
}
