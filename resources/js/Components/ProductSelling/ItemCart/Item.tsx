import TextInput from "@/Components/TextInput";
import { CircleX } from "lucide-react";
import { useEffect, useState } from "react";

export default function Item({
    product,
    index,
    formatRupiah,
    handleQuantityChange,
    handleDelete,
}) {
    // Local buffer for the qty input's raw text (issue #70) - handleQuantityChange
    // clamped every keystroke to >=1, so clearing the field to retype (e.g.
    // "5" -> "12") snapped back to 1 mid-edit before the new digits landed.
    // The empty/partial string now lives here and only gets clamped on blur;
    // the effect keeps it in sync when quantity changes from elsewhere
    // (+/- buttons, another edit).
    const [rawQuantity, setRawQuantity] = useState(String(product.quantity));

    useEffect(() => {
        setRawQuantity(String(product.quantity));
    }, [product.quantity]);

    const commitQuantity = () => {
        const parsed = parseInt(rawQuantity, 10);
        handleQuantityChange(product.id, Number.isNaN(parsed) ? 1 : parsed);
    };

    return (
        <div className="w-full border rounded-xl bg-white shadow-sm hover:shadow-md transition-all px-4 py-1">
            <div className="grid grid-cols-[1.8fr_1fr_1fr_1fr_auto] items-center gap-4">
                {/* ======================================================
                    SECTION 1 — PRODUCT INFO
                ====================================================== */}
                <div className="flex items-start gap-3 min-w-0">
                    {/* Number */}
                    <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {index + 1}
                    </div>

                    {/* Product Detail */}
                    <div className="min-w-0 flex flex-col">
                        {/* Product Name */}
                        <div className="font-bold text-gray-800 text-lg truncate tracking-tight">
                            {product.name}
                        </div>

                        {/* Barcode */}
                        <div className="text-sm text-gray-500 mt-1">
                            Barcode:{" "}
                            <span className="font-medium text-gray-700">
                                {product.barcode || "-"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* ======================================================
                    SECTION 2 — PRICE / PCS
                ====================================================== */}
                <div className="flex flex-col items-center justify-center border-l">
                    <div className="text-xs uppercase tracking-wide text-gray-400">
                        Harga / pcs
                    </div>

                    <div className="font-thin text-primary text-lg">
                        {formatRupiah(product.selling_price)}
                    </div>
                </div>

                {/* ======================================================
                    SECTION 3 — QUANTITY CONTROL
                ====================================================== */}
                <div className="flex flex-col items-center justify-center border-l pl-4">
                    <div className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                        Qty
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Minus */}
                        <button
                            type="button"
                            onClick={() =>
                                handleQuantityChange(
                                    product.id,
                                    product.quantity - 1,
                                )
                            }
                            disabled={product.quantity <= 1}
                            className={`
                                w-8 h-8 rounded border font-bold transition-all
                                ${
                                    product.quantity <= 1
                                        ? "border-red-300 text-red-300 cursor-not-allowed"
                                        : "border-green-500 text-green-600 hover:bg-green-50"
                                }
                            `}
                        >
                            -
                        </button>

                        {/* Input */}
                        <TextInput
                            type="number"
                            min={1}
                            max={product.stock_quantity}
                            value={rawQuantity}
                            onChange={(e) => setRawQuantity(e.target.value)}
                            onBlur={commitQuantity}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.currentTarget.blur();
                                }
                            }}
                            className="w-16 h-8 text-center border rounded font-semibold"
                        />

                        {/* Plus */}
                        <button
                            type="button"
                            onClick={() =>
                                handleQuantityChange(
                                    product.id,
                                    product.quantity + 1,
                                )
                            }
                            disabled={
                                product.quantity >= product.stock_quantity
                            }
                            className={`
                                w-8 h-8 rounded border font-bold transition-all
                                ${
                                    product.quantity >= product.stock_quantity
                                        ? "border-red-300 text-red-300 cursor-not-allowed"
                                        : "border-green-500 text-green-600 hover:bg-green-50"
                                }
                            `}
                        >
                            +
                        </button>
                    </div>

                    {/* Stock */}
                    {/* <div
                        className={`text-xs mt-2 font-medium ${
                            product.stock_quantity <= 5
                                ? "text-red-500"
                                : "text-green-600"
                        }`}
                    >
                        Stok: {product.stock_quantity}
                    </div> */}
                </div>

                {/* ======================================================
                    SECTION 4 — TOTAL PRICE
                ====================================================== */}
                <div className="flex flex-col items-center justify-center border-l pl-4">
                    <div className="text-xs uppercase tracking-wide text-gray-400">
                        Total
                    </div>

                    <div className="font-thin text-xl text-primary">
                        {formatRupiah(product.total_price)}
                    </div>
                </div>

                {/* ======================================================
                    SECTION 5 — DELETE
                ====================================================== */}
                <div className="flex justify-center items-center border-l pl-4">
                    <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        className="
                            p-2 rounded-lg
                            text-red-500
                            hover:bg-red-50
                            hover:scale-105
                            transition-all
                        "
                    >
                        <CircleX size={24} />
                    </button>
                </div>
            </div>
        </div>
    );
}
