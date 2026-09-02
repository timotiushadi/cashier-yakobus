import { Separator } from "@/Components/ui/separator";
import dayjs from "dayjs";
import "dayjs/locale/id";
import localizedFormat from "dayjs/plugin/localizedFormat";
import { useState } from "react";
import "../../../../../../css/custom/receipt.css";

dayjs.extend(localizedFormat);
dayjs.locale("id");

export default function PrintReceipt({ transaction }) {
    console.log(transaction);
    const [data, setData] = useState({
        relatedProducts: transaction.product,
        relatedPayment: transaction.selling_payment,
    });

    const printWindow = () => {
        window.print();
    };

    const formatRupiah = (value: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        })
            .format(value)
            .replace(/,00$/, ",-");
    };

    return (
        <>
            <div className="container mx-auto">
                <div className="w-[80mm] to-print mx-auto border ">
                    <div className="text-center">
                        <p className="text-xl font-bold">Cafe Yakobus</p>
                        <p className="text-sm font-medium">
                            Puri Widya Kencana Blok
                        </p>
                        <p className="text-sm font-medium">
                            LL01-06, Citraland, Surabaya
                        </p>
                        <Separator className="exact my-1 h-[3px] bg-black exact rounded-3xl" />
                    </div>
                    <div className="flex justify-between">
                        <p className="text-sm">
                            Operator: {transaction.user?.name}
                        </p>
                        <p className="text-sm">
                            {new Intl.DateTimeFormat("en-US", {
                                dateStyle: "medium",
                                timeStyle: "short",
                                timeZone: "Asia/Jakarta",
                                hour12: false,
                            }).format(new Date(transaction?.created_at))}
                        </p>
                    </div>
                    <Separator className="exact my-1 h-[3px] bg-black exact rounded-3xl" />
                    <div className="flex flex-col my-2 ">
                        {/* Header for item list */}
                        <div className="flex justify-between font-bold text-sm">
                            <h1 className="flex-1">Item</h1>
                            <h1 className="flex-1 text-right w-1">Qty</h1>
                            <h1 className="flex-1 text-right">Price</h1>
                            <h1 className="flex-1 text-right">Total</h1>
                        </div>

                        {/* Iterate each product in transaction */}
                        <ul className="list-disc list-inside">
                            {transaction.product_selling_transaction?.map(
                                (transaction, index) => (
                                    console.log("transaction:", transaction),
                                    (
                                        <li
                                            key={index}
                                            className="flex justify-between items-center text-sm"
                                        >
                                            <div className="flex-1 w-16">
                                                {
                                                    data.relatedProducts[index]
                                                        .name
                                                }
                                            </div>
                                            <div className="flex-1 text-right w-1">
                                                {transaction.quantity}
                                            </div>
                                            <div className="flex-1 text-right">
                                                {
                                                    data.relatedProducts[index]
                                                        ?.selling_price || "0" // Add safe navigation and fallback
                                                }
                                            </div>
                                            {/* Columns for total, quantity * price */}
                                            <div className="flex-1 text-right">
                                                {
                                                    transaction.quantity *
                                                        data.relatedProducts[
                                                            index
                                                        ]?.selling_price || "0" // Add safe navigation and fallback
                                                }
                                            </div>
                                        </li>
                                    )
                                ),
                            )}
                        </ul>
                        <div className="font-bold text-sm">
                            <div className="flex justify-between items-center text-sm font-bold mt-2">
                                <h1>Total</h1>
                                <h1>
                                    {formatRupiah(
                                        transaction.selling_payment?.amount ||
                                            "0",
                                    )}
                                </h1>
                            </div>
                            <div className="flex justify-between items-center text-sm mt-2">
                                <h1>Payment Method</h1>
                                <h1>
                                    {data.relatedPayment?.payment_method || "0"}
                                </h1>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <h1>Paid</h1>
                                <h1>
                                    {formatRupiah(
                                        transaction.selling_payment
                                            ?.amount_received || "0",
                                    )}
                                </h1>
                            </div>
                            {/* Optional chaining (issue #48) - every other
                                selling_payment access on this page already
                                guards it; this one didn't, so a transaction
                                without a payment record (pending/corrupt
                                data) crashed the print page with a
                                TypeError. */}
                            {transaction.selling_payment?.refund !== "0" && (
                                <div className="flex justify-between items-center text-sm">
                                    <h1>Refund</h1>
                                    <div className="flex items-center">
                                        <h1>
                                            {formatRupiah(
                                                transaction.selling_payment
                                                    ?.refund || "0",
                                            )}
                                        </h1>
                                    </div>
                                </div>
                            )}
                        </div>
                        <Separator className="exact my-1 h-[3px] bg-black exact rounded-3xl" />
                        <div className="text-center font-medium text-sm space-y-2">
                            <p>
                                Terima kasih telah berbelanja di <br />
                                Cafe St. Yakobus
                            </p>
                            <p className="text-xs text-white bg-black exact rounded-lg p-2">
                                Barang yang sudah dibeli, tidak dapat
                                dikembalikan ataupun ditukar
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <div className="no-print flex justify-end mr-12">
                <button
                    onClick={printWindow}
                    className="mt-6 bg-blue-500 text-white px-4 py-2 rounded-md "
                >
                    Print Barcodes
                </button>
            </div>
        </>
    );
}
