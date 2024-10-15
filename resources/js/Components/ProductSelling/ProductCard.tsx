import { Button } from "../ui/button";
import {
    Card,
    CardContent,
    CardDescription,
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
        <Card className="bg-white shadow-lg rounded-lg overflow-hidden min-w-[200px] h-[250px]">
            <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-800 mb-2">
                    <div className="flex justify-between">
                        <span>{product.name}</span>
                        <span>{product.id}</span>
                    </div>
                    <span className="text-sm text-red-400 font-normal mb-0">
                        {product.supplier.name}
                    </span>
                </CardTitle>
                <CardDescription className="text-gray-600 text-sm my-0">
                    {product.description}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-gray-800 text-md font-bold text-center">
                    {formatRupiah(product.selling_price)}
                </p>
            </CardContent>
            <CardFooter className="self-end">
                <Button className="w-full" onClick={() => onAddToCart(product)}>
                    Add to Cart
                </Button>
            </CardFooter>
        </Card>
    );
}
