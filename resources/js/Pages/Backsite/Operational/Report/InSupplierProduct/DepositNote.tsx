import { Head } from "@inertiajs/react";
import "../../../../../../css/custom/receipt.css";

/**
 * Deposit note for one vendor (issue #88).
 *
 * Printed at deposit time and carried to the count. The "Sisa" and "Terjual"
 * columns are deliberately left empty: the count happens walking the display
 * case with the vendor, not in front of a screen, so the petugas writes the
 * remainder by hand and subtracts from the deposited figure right there.
 *
 * The one thing the paper must not get wrong is the deposited number — that
 * is the whole reason this replaces the hand-written note. It comes from
 * `product.initial_quantity`, the same field the return screen prices the
 * payout from.
 */
export default function DepositNote({ supplier, products, printed_at }) {
    const printWindow = () => {
        window.print();
    };

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleString("id-ID", {
            dateStyle: "long",
            timeStyle: "short",
        });

    const totalDeposited = products.reduce(
        (sum, p) => sum + Number(p.initial_quantity ?? 0),
        0,
    );

    return (
        <>
            <Head title={`Nota Setor - ${supplier.no} ${supplier.name}`} />

            <div className="container mx-auto">
                <div className="w-[80mm] mx-auto border p-2">
                    {/* Store header */}
                    <div className="text-center">
                        <p className="text-lg font-bold">Cafe Yakobus</p>
                        <p className="text-sm">Puri Widya Kencana Blok</p>
                        <p className="text-sm">LL01-06</p>
                        <p className="text-sm">Citraland, Surabaya</p>
                    </div>

                    <div className="text-center font-bold my-2 py-1 px-4 rounded-lg bg-black exact text-white">
                        Nota Setor
                    </div>

                    {/* Vendor identity — read out loud during the count, so it
                        has to be the first thing on the page. */}
                    <div className="border border-black p-2 mb-2">
                        <div className="text-xl font-bold">
                            Vendor {supplier.no}
                        </div>
                        <div className="text-sm font-semibold">
                            {supplier.name}
                        </div>
                        {supplier.contact && (
                            <div className="text-xs">{supplier.contact}</div>
                        )}
                    </div>

                    <div className="text-xs mb-2">
                        Dicetak: {formatDate(printed_at)}
                    </div>

                    {/* Column header. Sisa and Terjual stay empty on purpose. */}
                    <div className="grid grid-cols-[1fr_auto_auto_auto] gap-1 text-xs font-bold border-b-2 border-black pb-1">
                        <span>Barang</span>
                        <span className="w-10 text-center">Setor</span>
                        <span className="w-10 text-center">Sisa</span>
                        <span className="w-10 text-center">Jual</span>
                    </div>

                    {products.length === 0 ? (
                        <div className="text-center text-sm py-4">
                            Tidak ada barang yang disetor.
                        </div>
                    ) : (
                        products.map((p) => (
                            <div
                                key={p.id}
                                className="grid grid-cols-[1fr_auto_auto_auto] gap-1 text-xs items-stretch border-b border-black py-1"
                            >
                                <span className="break-words leading-tight self-center">
                                    {p.name}
                                </span>
                                <span className="w-10 text-center font-bold self-center">
                                    {p.initial_quantity}
                                </span>
                                {/* Blank boxes tall enough to write in. */}
                                <span className="w-10 h-6 border border-black" />
                                <span className="w-10 h-6 border border-black" />
                            </div>
                        ))
                    )}

                    <div className="flex justify-between font-bold text-sm mt-2 pt-1 border-t-2 border-black">
                        <span>Total Setor</span>
                        <span>{totalDeposited} pcs</span>
                    </div>

                    {/* Signature block: the count is agreed jointly, so both
                        sides sign the paper the numbers were written on. */}
                    <div className="grid grid-cols-2 gap-2 mt-6 text-xs text-center">
                        <div>
                            <div className="h-12" />
                            <div className="border-t border-black pt-1">
                                Petugas
                            </div>
                        </div>
                        <div>
                            <div className="h-12" />
                            <div className="border-t border-black pt-1">
                                Vendor
                            </div>
                        </div>
                    </div>

                    <div className="text-center text-xs mt-3">
                        <p>
                            Kolom Sisa & Jual diisi saat penghitungan
                            <br />
                            bersama vendor.
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex justify-end mt-4">
                <button
                    onClick={printWindow}
                    className="bg-blue-500 text-white px-4 py-2 rounded-md no-print"
                >
                    Cetak Nota
                </button>
            </div>
        </>
    );
}
