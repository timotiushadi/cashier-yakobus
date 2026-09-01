// components/PaymentSection.tsx

import TemplateMoneyButtons from "@/Components/ProductSelling/TemplateAmount/TemplateMoneyButtons";
import ButtonWithAlert from "@/Components/SellingTransaction/ConfirmButton";
import TextInput from "@/Components/TextInput";
import PaymentMethod from "@/Data/Json/PaymentMethod.json";
import { Check } from "lucide-react";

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
    formatRupiah,
}) {
    const isCash = selectedPayment === "1";
    // Backend already rejects amount_received < total for cash (422), but
    // the UI let the cashier click Submit anyway and only find out after
    // the round trip (issue #72). Block it here too.
    const isAmountInsufficient = isCash && Number(amountReceived) < Number(totalPayment);

    return (
        <div className="w-[25%] space-y-4">
            <div className="rounded-lg bg-white border p-4 space-y-4 text-xl">
                {/* ================= TITLE ================= */}
                <div className="bg-secondary text-center text-primary p-3 rounded-md font-semibold">
                    Pembayaran
                </div>

                {/* ================= TOTAL ================= */}
                <div className="h-14 flex items-center justify-center rounded-lg text-2xl font-semibold text-red-700 border-4 border-red-500 bg-red-50 shadow-md">
                    {formatRupiah(totalPayment)}
                </div>

                {/* ================= PAYMENT METHOD ================= */}
                <div className="flex gap-3 font-semibold">
                    {PaymentMethod.methods.map((method) => (
                        <button
                            key={method.id}
                            type="button"
                            onClick={() =>
                                handlePaymentMethodChange(method.id.toString())
                            }
                            className={`relative p-2 rounded-lg w-full text-xl ${
                                selectedPayment === method.id.toString()
                                    ? "bg-primary text-secondary"
                                    : "bg-secondary text-primary"
                            }`}
                        >
                            {method.name}
                            {selectedPayment === method.id.toString() && (
                                <Check
                                    size={26}
                                    className="absolute -top-2 -right-2 bg-secondary border border-primary rounded-sm text-green-600"
                                />
                            )}
                        </button>
                    ))}
                </div>

                {/* ================= CASH SECTION (CONDITIONAL DOM) ================= */}
                {isCash && (
                    <div className="space-y-4 border-t pt-4">
                        {/* Amount Received */}
                        <div className="flex flex-col gap-2">
                            <label className="font-semibold">Diterima:</label>
                            <TextInput
                                className="w-full border-4 rounded-lg text-xl"
                                mask={{
                                    alias: "numeric",
                                    groupSeparator: ",",
                                    prefix: "Rp ",
                                }}
                                value={amountReceived}
                                onChange={(e) =>
                                    setAmountReceived(
                                        parseFloat(
                                            e.target.value.replace(
                                                /Rp\s?|,/g,
                                                "",
                                            ),
                                        ) || 0,
                                    )
                                }
                            />
                        </div>

                        {/* Template Money Buttons */}
                        <TemplateMoneyButtons
                            setAmountReceived={setAmountReceived}
                        />

                        {/* Refund */}
                        <div className="flex justify-between items-center">
                            <span className="font-semibold">
                                {refund > 0 ? "Kembali:" : "Kurang:"}
                            </span>
                            <span
                                className={`px-3 py-1 rounded-md font-semibold text-white ${
                                    refund > 0
                                        ? "bg-green-500"
                                        : "bg-red-500"
                                }`}
                            >
                                {formatRupiah(refund)}
                            </span>
                        </div>
                    </div>
                )}

                {/* ================= CONFIRM BUTTON ================= */}
                <ButtonWithAlert
                    formData={{
                        items: cart,
                        payment_method: selectedPayment,
                        total_payment: totalPayment,
                        amount_received: amountReceived,
                        refund,
                        session_id: session_id.id,
                    }}
                    resetForm={onSuccess}
                    disabled={isAmountInsufficient}
                />
            </div>
        </div>
    );
}
