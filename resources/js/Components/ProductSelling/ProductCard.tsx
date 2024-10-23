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

export default function ProductCard({ product, onAddToCart }) {
    return (
        <Card className="bg-white shadow-lg rounded-lg overflow-hidden min-w-[200px] h-[170px]">
            <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-800 mb-2">
                    <div className="flex justify-between">
                        <span>{product.name}</span>
                        <span className="border px-4 py-0 rounded-lg bg-primary text-white text-2xl">
                            {product.supplier.id}
                        </span>
                    </div>
                    <span className="text-sm text-red-400 font-normal mb-0">
                        {product.supplier.name}
                    </span>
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
            <CardFooter className="self-end">
                <Button className="w-full" onClick={() => onAddToCart(product)}>
                    Add to Cart
                </Button>
            </CardFooter>
        </Card>
    );
}
