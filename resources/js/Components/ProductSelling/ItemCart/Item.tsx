import TextInput from "@/Components/TextInput";
import { BookImage, CircleX } from "lucide-react";

export default function Item({
    product,
    formatRupiah,
    handleQuantityChange,
    handleDelete,
}) {
    return (
        <div className="w-48 flex flex-col items-center gap-2 border border-slate-400 shadow-lg rounded-lg p-4 relative">
            <div className="w-full h-32 bg-primary flex justify-center items-center rounded-md">
                <BookImage color="white" />
            </div>
            <CircleX
                color="red"
                className="absolute top-6 right-6 cursor-pointer"
                onClick={() => handleDelete(product.id)}
            />
            {/* Item Properties */}
            <div className="text-lg font-semibold text-center">
                {product.name}
            </div>

            {/* Total Price */}
            <div
                id={`totalPrice-${product.id}`}
                className="text-white rounded-lg w-full text-center text-lg px-4 py-2 bg-primary font-medium"
            >
                {formatRupiah(product.total_price)}
            </div>

            {/* Quantity */}
            <div className="flex flex-row justify-center gap-2 w-full rounded-lg">
                <button
                    type="button"
                    onClick={() =>
                        handleQuantityChange(product.id, product.quantity - 1)
                    }
                    disabled={product.quantity <= 1}
                    className={`w-10 text-lg h-full shadow-lg rounded-lg border text-black font-semibold ${product.quantity <= 1 ? "border-red-500 cursor-not-allowed" : "border-green-500"}`}
                >
                    -
                </button>
                <TextInput
                    id={`quantity-${product.id}`}
                    type="number"
                    min={1}
                    max={product.stock_quantity}
                    className=" w-14 text-center shadow-lg border border-black"
                    value={product.quantity}
                    onChange={(e) =>
                        handleQuantityChange(
                            product.id,
                            parseInt(e.target.value),
                        )
                    }
                    required
                />
                <button
                    type="button"
                    className={`w-10 text-lg h-full shadow-lg rounded-lg border text-black font-semibold ${product.stock_quantity <= product.quantity ? "border-red-500 cursor-not-allowed" : "border-green-500"}`}
                    onClick={() =>
                        handleQuantityChange(product.id, product.quantity + 1)
                    }
                    disabled={product.stock_quantity <= product.quantity}
                >
                    +
                </button>
            </div>
        </div>
    );
}
