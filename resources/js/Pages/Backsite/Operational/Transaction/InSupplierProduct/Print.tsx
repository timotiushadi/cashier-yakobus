import { Head } from "@inertiajs/react";
import dayjs from "dayjs";
import "dayjs/locale/id";
import localizedFormat from "dayjs/plugin/localizedFormat";
import "../../../../../../css/custom/receipt.css";

dayjs.extend(localizedFormat);
dayjs.locale("id");

export default function PrintReceipt({ transaction }) {
    console.log(transaction);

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
            {/* title set to transaction id */}
            <Head title={transaction?.id} />
            <div className="container mx-auto pb-4">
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
                        <p className="text-sm">{transaction?.created_at}</p>
                    </div>
                    <div className="flex flex-col my-4 space-y-2">
                        {/* Header for item list */}
                        <div className="flex justify-between font-bold text-sm border-b pb-2">
                            <h1 className="flex-1">Item</h1>
                            <h1 className="flex-1 text-center">Quantity</h1>
                            <h1 className="flex-1 text-right">Price</h1>
                        </div>

                        {/* Iterate each product in transaction */}
                        {/* {transaction.map(
                            (transaction, index) => (
                                console.log(transaction),
                                (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center text-sm"
                                    >
                                        <span className="flex-1">
                                            {data.relatedProducts[index].name}
                                        </span>
                                        <span className="flex-1 text-center ">
                                            {transaction.quantity}
                                        </span>
                                        <span className="flex-1 text-right">
                                            {formatRupiah(
                                                data.relatedProducts[index]
                                                    .selling_price,
                                            )}
                                        </span>
                                    </div>
                                )
                            ),
                        )} */}
                        <div
                            className="font-bold text-sm border-t pt-2
                    "
                        >
                            <div className="flex justify-between items-center text-sm font-bold mt-4 border-t pt-2">
                                <h1>Total</h1>
                                {/* <h1>
                                    {formatRupiah(
                                        transaction.selling_payment.amount,
                                    )}
                                </h1> */}
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <h1>Paid</h1>
                                {/* <h1>
                                    {formatRupiah(
                                        transaction.selling_payment
                                            .amount_received,
                                    )}
                                </h1> */}
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <h1>Refund</h1>
                                <div className="flex items-center">
                                    {/* <h1>
                                        {formatRupiah(
                                            transaction.selling_payment.refund,
                                        )}
                                    </h1> */}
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
            </div>
            <div>
                <button
                    onClick={printWindow}
                    className="mt-6 bg-blue-500 text-white px-4 py-2 rounded-md no-print"
                >
                    Print Barcodes
                </button>
            </div>
        </>
    );
}
