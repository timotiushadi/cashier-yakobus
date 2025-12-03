import TextInput from "@/Components/TextInput";
import { CircleX } from "lucide-react";

export default function Item({
    product,
    formatRupiah,
    handleQuantityChange,
    handleDelete,
}) {
    return (
        // <div className="w-48 flex flex-col items-center gap-2 border border-slate-400 shadow-lg rounded-lg p-4 relative">
        //     <div className="w-full h-32 bg-primary flex justify-center items-center rounded-md">
        //         <BookImage color="white" />
        //     </div>
        //     <CircleX
        //         color="red"
        //         className="absolute top-6 right-6 cursor-pointer"
        //         onClick={() => handleDelete(product.id)}
        //     />
        //     {/* Item Properties */}
        //     <div className="text-lg font-semibold text-center">
        //         {product.name}
        //     </div>

        //     {/* Total Price */}
        //     <div
        //         id={`totalPrice-${product.id}`}
        //         className="text-white rounded-lg w-full text-center text-lg px-4 py-2 bg-primary font-medium"
        //     >
        //         {formatRupiah(product.total_price)}
        //     </div>

        //     {/* Quantity */}
        //     <div className="flex flex-row justify-center gap-2 w-full rounded-lg">
        //         <button
        //             type="button"
        //             onClick={() =>
        //                 handleQuantityChange(product.id, product.quantity - 1)
        //             }
        //             disabled={product.quantity <= 1}
        //             className={`w-10 text-lg h-full shadow-lg rounded-lg border text-black font-semibold ${product.quantity <= 1 ? "border-red-500 cursor-not-allowed" : "border-green-500"}`}
        //         >
        //             -
        //         </button>
        //         <TextInput
        //             id={`quantity-${product.id}`}
        //             type="number"
        //             min={1}
        //             max={product.stock_quantity}
        //             className=" w-14 text-center shadow-lg border border-black"
        //             value={product.quantity}
        //             onChange={(e) =>
        //                 handleQuantityChange(
        //                     product.id,
        //                     parseInt(e.target.value),
        //                 )
        //             }
        //             required
        //         />
        //         <button
        //             type="button"
        //             className={`w-10 text-lg h-full shadow-lg rounded-lg border text-black font-semibold ${product.stock_quantity <= product.quantity ? "border-red-500 cursor-not-allowed" : "border-green-500"}`}
        //             onClick={() =>
        //                 handleQuantityChange(product.id, product.quantity + 1)
        //             }
        //             disabled={product.stock_quantity <= product.quantity}
        //         >
        //             +
        //         </button>
        //     </div>
        // </div>
        <div className="min-w-40 max-w-40 flex flex-col gap-4 border border-slate-300 rounded-lg shadow-sm p-2 relative bg-white hover:shadow-md transition-all">
            {/* Hapus gambar, langsung tampilkan nama & tombol hapus */}
            <div className="flex justify-between items-start">
                <div className="text-lg font-semibold text-gray-800 leading-tight truncate max-w-[80%]">
                    {product.name}
                </div>

                <CircleX
                    color="red"
                    className="cursor-pointer mt-0.5"
                    onClick={() => handleDelete(product.id)}
                    size={18}
                />
            </div>

            {product.barcode && (
                <div className="text-gray-500 tracking-wider bg-slate-50 border border-slate-200 rounded-md px-2 py-0.5 text-center">
                    {product.barcode}
                </div>
            )}

            {/* Harga total */}
            <div
                id={`totalPrice-${product.id}`}
                className="text-primary text-base font-semibold text-center py-1 rounded-md border border-primary bg-primary/10"
            >
                {formatRupiah(product.total_price)}
            </div>

            {/* Jumlah & kontrol kuantitas */}
            <div className="flex justify-center items-center text-sm mt-1">
                <div className="flex items-center gap-2">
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
                    w-7 h-7 rounded border text-sm font-bold 
                    ${
                        product.quantity <= 1
                            ? "border-red-400 text-red-400 cursor-not-allowed"
                            : "border-green-500 text-green-600 hover:bg-green-50"
                    }
                `}
                    >
                        -
                    </button>

                    <TextInput
                        id={`quantity-${product.id}`}
                        type="number"
                        min={1}
                        max={product.stock_quantity}
                        value={product.quantity}
                        onChange={(e) =>
                            handleQuantityChange(
                                product.id,
                                parseInt(e.target.value),
                            )
                        }
                        required
                        className="w-12 h-7 text-center border border-slate-400 rounded text-sm"
                    />

                    <button
                        type="button"
                        onClick={() =>
                            handleQuantityChange(
                                product.id,
                                product.quantity + 1,
                            )
                        }
                        disabled={product.stock_quantity <= product.quantity}
                        className={`
                    w-7 h-7 rounded border text-sm font-bold
                    ${
                        product.stock_quantity <= product.quantity
                            ? "border-red-400 text-red-400 cursor-not-allowed"
                            : "border-green-500 text-green-600 hover:bg-green-50"
                    }
                `}
                    >
                        +
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-2 justify-between items-center text-gray-600 bg-slate-50 rounded-md border border-slate-200 px-2 py-1">
                {/* Harga per pcs */}
                <span className="font-medium text-sm bg-white border px-2 rounded-md py-1">
                    {formatRupiah(product.selling_price)}{" "}
                    <span className="text-gray-400">/ pcs</span>
                </span>

                {/* Info stok */}
                <span
                    className={`font-semibold border bg-white rounded-md py-1 px-2 ${
                        product.stock_quantity <= 5
                            ? "text-red-500"
                            : "text-green-600"
                    }`}
                >
                    Stok: {product.stock_quantity}
                </span>
            </div>
        </div>
    );
}
