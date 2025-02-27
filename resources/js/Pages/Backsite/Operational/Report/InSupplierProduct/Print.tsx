import { Separator } from "@/Components/ui/separator";
import { Head } from "@inertiajs/react";
import dayjs from "dayjs";
import "dayjs/locale/id";
import localizedFormat from "dayjs/plugin/localizedFormat";
import "../../../../../../css/custom/receipt.css";

dayjs.extend(localizedFormat);
dayjs.locale("id");

export default function PrintReceipt({ transactions }) {
    console.log(transactions);

    const printWindow = () => {
        window.print();
    };

    return (
        <>
            {/* title set to transaction id */}
            <Head title={transactions?.id} />
            <div className="container mx-auto">
                <div className="w-[80mm] mx-auto border p-2">
                    <div className="text-center">
                        <p className="text-lg font-bold">Cafe Yakobus</p>
                        <p className="text-sm">Puri Widya Kencana Blok</p>
                        <p className="text-sm">LL01-06</p>
                        <p className="text-sm">Citraland, Surabaya</p>
                    </div>
                    <div className="text-center font-bold my-2 py-1 px-4 rounded-lg bg-black exact text-white">
                        Supply List - {new Date().toLocaleDateString("id-ID")}
                    </div>
                    <div className="grid gap-2">
                        {/* Header for item list */}
                        <div className="grid grid-cols-5 font-bold text-sm border-b">
                            <h1 className="">Supplier</h1>
                            <h1 className=" text-right">Item</h1>
                            <h1 className=" text-right">Qty</h1>
                            <h1 className=" text-right">Price</h1>
                            <h1 className=" text-right">Total</h1>
                        </div>

                        {/* Iterate through each product in transactions */}
                        {transactions.map((transaction, index) => (
                            <div
                                key={index}
                                className="grid grid-cols-5 items-center text-sm border-b-2"
                            >
                                <span className="truncate text-wrap">
                                    [{transaction.supplier.id}]
                                    {transaction.supplier.name}
                                </span>
                                <span className=" text-right">
                                    {transaction.product.name}
                                </span>
                                <span className=" text-right">
                                    {transaction.supply_quantity}
                                </span>
                                <span className=" text-right">
                                    {transaction.base_price}
                                </span>
                                <span className=" text-right">
                                    {transaction.total_amount}
                                </span>
                            </div>
                        ))}
                    </div>
                    <Separator className="bg-black exact my-2 h-1" />
                    <div className="space-y-2">
                        {/* Total Transaksi */}
                        <div className="flex justify-between">
                            <div>Total Transaksi:</div>
                            <div className="rounded-lg px-2 bg-black exact text-white font-semibold">
                                {transactions.length}
                            </div>
                        </div>
                        {/* Total Barang */}
                        <div className="flex justify-between">
                            <div>Total Barang:</div>
                            <div className="rounded-lg px-2 bg-black exact text-white font-semibold">
                                {transactions.reduce(
                                    (sum, transaction) =>
                                        sum +
                                        parseInt(
                                            transaction.supply_quantity,
                                            10,
                                        ),
                                    0,
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="text-center font-medium text-sm mt-2">
                        <p>
                            Terima kasih telah bertransaksi di <br />
                            Cafe St. Yakobus
                        </p>
                    </div>
                </div>
            </div>
            <div className="flex justify-end mt-4">
                <button
                    onClick={printWindow}
                    className=" bg-blue-500 text-white px-4 py-2 rounded-md no-print"
                >
                    Print Barcodes
                </button>
            </div>
        </>
    );
}
