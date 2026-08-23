// components/CartSection.tsx

import Item from "@/Components/ProductSelling/ItemCart/Item";
import { ShoppingBasket } from "lucide-react";
import { useEffect, useRef } from "react";

export default function CartSection({
    cart,
    formatRupiah,
    handleQuantityChange,
    handleDelete,
}) {
    // Scroll container ref
    const scrollRef = useRef<HTMLDivElement | null>(null);

    // Previous cart length
    const previousLength = useRef(0);

    // Auto scroll only when new item added
    useEffect(() => {
        if (cart.length > previousLength.current) {
            scrollRef.current?.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: "smooth",
            });
        }

        previousLength.current = cart.length;
    }, [cart]);

    return (
        <div className="w-[75%] rounded-lg bg-white border p-4 flex flex-col h-[22rem]">
            {/* Header */}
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

                {/* Total Jenis Barang */}
                <div className="ml-auto bg-primary/10 border border-primary/20 text-primary px-4 py-2 rounded-lg font-semibold">
                    {cart.length} Jenis Barang
                </div>
            </div>

            {/* Item List */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto pr-2 space-y-3"
            >
                {cart.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-300 font-medium text-center">
                        No item here, please scan barcode
                    </div>
                ) : (
                    cart.map((product, index) => (
                        <Item
                            key={product.id}
                            index={index}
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
