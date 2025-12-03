// components/CartSection.tsx

import Item from "@/Components/ProductSelling/ItemCart/Item";
import { ShoppingBasket } from "lucide-react";

export default function CartSection({
    cart,
    formatRupiah,
    handleQuantityChange,
    handleDelete,
}) {
    return (
        <div className="w-[75%] rounded-lg bg-white border p-4">
            <div className="flex flex-row items-center gap-4 font-medium text-xl text-muted-foreground mb-4">
                <div className="bg-secondary text-primary p-3 rounded-md font-semibold">
                    Keranjang
                </div>
                <div className="relative border border-black p-2 rounded-md inline-block">
                    <ShoppingBasket />
                    <span className="absolute -top-5 -right-7 flex items-center justify-center">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex items-center justify-center bg-red-600 text-white text-md font-bold px-3 py-2 rounded-full">
                            {cart.reduce((t, p) => t + p.quantity, 0)}
                        </span>
                    </span>
                </div>
            </div>

            <div className="flex flex-row gap-4 overflow-x-auto pb-2 w-full">
                {cart.length === 0 ? (
                    <div className="text-gray-300 font-medium m-auto text-center">
                        No item here, please scan barcode
                    </div>
                ) : (
                    cart.map((product) => (
                        <Item
                            key={product.id}
                            product={product}
                            formatRupiah={formatRupiah}
                            handleQuantityChange={handleQuantityChange}
                            handleDelete={handleDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
