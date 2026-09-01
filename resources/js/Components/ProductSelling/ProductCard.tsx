import { Ban, ShoppingBasket } from "lucide-react";
import { Button } from "../ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "../ui/card";

const formatRupiah = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    })
        .format(value)
        .replace(/,00$/, ",-");
};

const getCategoryBgColor = (category) => {
    switch (category) {
        case "Minuman":
            return "bg-blue-100";
        case "Nasi":
            return "bg-yellow-100";
        case "Lauk":
            return "bg-green-100";
        case "Buah":
            return "bg-red-100";
        case "Tas":
            return "bg-purple-100";
        case "Snack":
            return "bg-orange-100";
        case "ue":
            return "bg-pink-100";
        default:
            return "bg-white"; // Default background color
    }
};

export default function ProductCard({ product, onAddToCart, cart }) {
    // console.log(product);
    const existingProduct = cart.find((item) => item.id === product.id);
    const isOutOfStock =
        existingProduct && existingProduct.quantity >= product.stock_quantity;
    return (
        <Card
            className={`${getCategoryBgColor(product.product_category?.name)} shadow-lg rounded-lg overflow-hidden w-full h-min`}
        >
            <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-800">
                    <div className="flex justify-between">
                        <span className="whitespace-nowrap overflow-x-hidden max-w-24 truncate">
                            {product.name}
                        </span>
                        <div className="flex justify-between gap-4 text-md">
                            <span className="text-red-600 whitespace-nowrap max-w-16 text-right overflow-x-hidden">
                                {product.supplier?.name ?? "-"}
                            </span>
                            <span className="border px-2 py-0 rounded-lg bg-white text-primary text-2xl h-8 flex items-center justify-center">
                                {product.supplier?.id ?? "-"}
                            </span>
                        </div>
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex justify-between text-gray-800 text-md font-bold ">
                    <span>Stock: {product.stock_quantity}</span>
                    <span>{formatRupiah(product.selling_price)}</span>
                </div>
            </CardContent>
            <CardFooter className="mt-auto">
                <Button
                    className={`w-full ${isOutOfStock ? "bg-red-500" : ""}`}
                    onClick={() => onAddToCart(product)}
                    disabled={isOutOfStock}
                >
                    {`${isOutOfStock ? "Out of Stock" : "Add to Cart"}`}
                    {isOutOfStock ? <Ban /> : <ShoppingBasket />}
                </Button>
            </CardFooter>
        </Card>
    );
}
