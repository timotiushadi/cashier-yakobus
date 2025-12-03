// components/PaymentSection.tsx

import ButtonWithAlert from "@/Components/SellingTransaction/ConfirmButton";
import PaymentMethod from "@/Data/Json/PaymentMethod.json";
import { Check, Pencil } from "lucide-react";
import { useState } from "react";
import TemplateMoneyModal from "./TemplateAmount/TemplateMoneyModal";

export default function PaymentSection({
    totalPayment,
    selectedPayment,
    amountReceived,
    refund,
    setAmountReceived,
    handlePaymentMethodChange,
    cart,
    session_id,
    onSuccess,
    errors,
    formatRupiah,
}) {
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <div className="w-[25%] space-y-4">
            <div className="rounded-lg bg-white border p-4 space-y-4 text-xl relative">
                {/* Title */}
                <div className="bg-secondary text-center text-primary p-3 rounded-md font-semibold">
                    Pembayaran
                </div>

                {/* Total */}
                <div className="h-12 flex items-center justify-center p-2 rounded-lg text-2xl font-semibold text-red-700 border-4 border-red-500 bg-red-50 shadow-md">
                    {formatRupiah(totalPayment)}
                </div>

                {/* Payment Method */}
                <div className="flex gap-4 font-semibold">
                    {PaymentMethod.methods.map((method) => (
                        <button
                            key={method.id}
                            type="button"
                            onClick={() =>
                                handlePaymentMethodChange(method.id.toString())
                            }
                            className={`${
                                selectedPayment === method.id.toString()
                                    ? "bg-primary text-secondary"
                                    : "bg-secondary text-primary"
                            } p-2 rounded-lg w-full relative text-xl`}
                        >
                            {method.name}
                            {selectedPayment === method.id.toString() && (
                                <Check
                                    className="absolute -top-3 -right-3 bg-secondary border border-primary rounded-sm p-1 text-green-600 "
                                    size={28}
                                />
                            )}
                        </button>
                    ))}
                </div>

                {/* ======================================
                    CASH SECTION IN MODAL (NO HEIGHT CHANGE)
                ====================================== */}
                <div
                    className="transition-all duration-300"
                    style={{
                        maxHeight: selectedPayment === "1" ? "200px" : "0px",
                        opacity: selectedPayment === "1" ? 1 : 0,
                        overflow: "hidden",
                    }}
                >
                    {/* Current Cash Display */}
                    <div className="flex justify-between items-center mt-4">
                        <div className="font-semibold text-lg">Diterima:</div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-bold">
                                {formatRupiah(amountReceived)}
                            </span>
                            <button
                                type="button"
                                className="p-2 bg-blue-200 rounded-md"
                                onClick={() => setModalOpen(true)}
                            >
                                <Pencil size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Refund */}
                    <div className="flex justify-between items-center mt-4">
                        <h5 className="font-semibold">
                            {refund > 0 ? "Kembali:" : "Kurang:"}
                        </h5>
                        <span
                            className={`p-2 rounded-md font-semibold text-white ${
                                refund > 0 ? "bg-green-500" : "bg-red-500"
                            }`}
                        >
                            {formatRupiah(refund)}
                        </span>
                    </div>
                </div>

                {/* Confirm Button */}
                <ButtonWithAlert
                    formData={{
                        items: cart,
                        payment_method: selectedPayment,
                        total_payment: totalPayment,
                        amount_received: amountReceived,
                        refund,
                        session_id: session_id,
                    }}
                    resetForm={onSuccess}
                />
            </div>

            {/* Cash Input Modal */}
            <TemplateMoneyModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={setAmountReceived}
                initialValue={amountReceived}
            />
        </div>
    );
}
