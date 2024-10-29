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

export default function ProductCard({ product, onAddToCart }) {
    console.log(product);
    return (
        <Card
            className={`${getCategoryBgColor(product.product_category.name)} shadow-lg rounded-lg overflow-hidden min-w-[200px] h-[210px] flex flex-col`}
        >
            <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-800 mb-2">
                    <div className="flex justify-between">
                        <span>{product.name}</span>
                        <span className="border px-2 py-0 rounded-lg bg-white text-primary text-2xl h-8 flex items-center justify-center">
                            {product.supplier.id}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm text-red-600 font-bold mb-0">
                            {product.supplier.name}
                        </span>
                        <span className="text-sm font-bold mb-0">
                            {product.product_category.name}
                        </span>
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex justify-between text-gray-800 text-md font-bold ">
                    <span className="">Stock: {product.stock_quantity}</span>
                    <span className="">
                        {formatRupiah(product.selling_price)}
                    </span>
                </div>
            </CardContent>
            <CardFooter className="mt-auto">
                <Button className="w-full" onClick={() => onAddToCart(product)}>
                    Add to Cart
                </Button>
            </CardFooter>
        </Card>
    );
}
