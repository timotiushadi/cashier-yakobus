import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import BarcodeCard from "@/Components/InSupplierProductTransaction/BarcodeCard";
import ButtonWithAlert from "@/Components/InSupplierProductTransaction/ConfirmButton";
import HistoryCard from "@/Components/InSupplierProductTransaction/HistoryCard";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
import { useEffect, useRef, useState } from "react";

export default function Index({ auth }) {
    const barcodeInputRef = useRef(null);
    const { toast } = useToast();
    const [history, setHistory] = useState([]);
    const [cart, setCart] = useState([]);
    const [temp, setTemp] = useState({
        barcode: "",
    });
    const [errors, setErrors] = useState({
        cart: "",
        barcode: "",
        quantity: "",
    });
    const [loading, setLoading] = useState(false);

    const addToCart = (product) => {
        setCart((prevCart) => {
            const existingProduct = prevCart.find(
                (item) => item.id === product.id,
            );
            if (existingProduct) {
                // If the product already exists, increase the quantity and update total price
                return prevCart.map((item) =>
                    item.id === product.id
                        ? {
                              ...item,
                              quantity: item.quantity + 1,
                              total_price:
                                  (item.quantity + 1) * item.selling_price,
                          }
                        : item,
                );
            }

            // If it's a new product, add it to the cart
            return [
                ...prevCart,
                { ...product, quantity: 1, total_price: product.selling_price },
            ];
        });
    };

    const handleQuantityChange = (index: number, quantity: number) => {
        if (quantity < 1) return;
        // Update the quantity of the product in the cart
        setCart((prevCart) => {
            const updatedCart = [...prevCart];
            updatedCart[index].quantity = quantity;
            updatedCart[index].total_price =
                updatedCart[index].quantity * updatedCart[index].selling_price;
            return updatedCart;
        });
    };

    const handleDelete = (index: number) => {
        // Remove the product from the cart
        setCart((prevCart) => {
            const updatedCart = [...prevCart];
            updatedCart.splice(index, 1);
            return updatedCart;
        });
    };

    const handleSendTransaction = async (event) => {
        event.preventDefault();
        if (!cart.length) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                cart: "Please add items to the cart.",
            }));
            return;
        }

        const data = {
            items: cart,
            created_by: auth.user.id,
        };

        try {
            const response = await axios.post(
                route("frontsite.in.product.update"),
                {
                    data,
                },
            );

            if (response.status === 200) {
                // Show success toast
                toast({
                    title: "Success",
                    description: response.data.message,
                    duration: 800,
                });

                // Reset cart
                setCart([]);
                setTemp({ barcode: "" });
                // Refresh history
                // fetchHistory();
            } else {
                console.error("Error:", response.data);
            }
        } catch (err) {
            if (err.response && err.response.data.errors) {
                setErrors(err.response.data.errors); // Set specific error messages
            } else {
                console.error("Transaction error:", err);
            }
        }
    };

    const fetchProductDetails = async (barcode) => {
        try {
            const response = await axios.get(
                route("api.product.item", barcode),
            );
            const product = response.data.transactions.original;
            console.log("Product details:", product);

            // Create a product object to add to the cart
            const newProduct = {
                id: product.id, // assuming `id` is the product identifier
                name: product.name,
                selling_price: product.selling_price,
                quantity: 1, // default quantity
                total_price: parseFloat(product.selling_price), // initial total price is price * quantity
                supplier: {
                    id: product.supplier.id,
                    name: product.supplier.name,
                },
            };

            // Add the new product to the cart using addToCart logic
            addToCart(newProduct);

            // Clear barcode field input value
            setTemp({ barcode: "" });
        } catch (error) {
            console.log("Error fetching product details:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: error.response.data.error,
                duration: 2000,
            });
        }
        refocus();
        fetchHistory();
    };

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route("api.in.history"));
            setHistory(response.data);
        } catch (error) {
            console.error("Error fetching history:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatRupiah = (value: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        })
            .format(value)
            .replace(/,00$/, ",-");
    };

    const refocus = () => {
        barcodeInputRef.current?.focus();
        console.log("Refocusing...");
    };

    useEffect(() => {
        refocus();
        fetchHistory();
    }, []);

    return (
        <Authenticated user={auth.user}>
            <Head title="Today Procurement" />

            {history.length > 0 && (
                <div className="px-4 mb-4">
                    <div className="rounded-lg bg-white p-4 text-center">
                        <div className="font-semibold text-lg bg-primary text-white py-2 px-4 mb-2 rounded-lg">
                            {/* TOday by date history */}
                            History - {new Date().toLocaleDateString("id-ID")}
                        </div>
                        <div className="w-full flex flex-row gap-2 overflow-x-auto">
                            {history.map((item, index) => (
                                <HistoryCard
                                    item={item}
                                    refresh={fetchHistory}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Barcode Card */}
            <div className="px-4 mb-4">
                <BarcodeCard
                    barcodeInputRef={barcodeInputRef}
                    onBarcodeSubmit={fetchProductDetails}
                    loading={loading}
                    refocus={refocus}
                />
            </div>

            <form onSubmit={handleSendTransaction}>
                <div className="w-full mb-4 gap-4 flex justify-between px-4 flex-col lg:flex-row">
                    {/* Left Section */}
                    <div className="w-full lg:w-[70%] rounded-lg bg-white border p-4">
                        {/* Card Heading */}
                        <h4 className="font-medium text-center text-xl text-muted-foreground leading-none mb-2">
                            List
                        </h4>
                        <div className="max-h-[400px] h-full overflow-y-auto">
                            {cart.length === 0 ? (
                                <div className="flex justify-center items-center min-h-full ">
                                    <h4 className="text-gray-300 font-medium my-4">
                                        No item here, please add using scanner
                                        or input barcode in Barcode Field
                                    </h4>
                                </div>
                            ) : (
                                cart.map(
                                    (product, index) => (
                                        console.log(product),
                                        (
                                            <div
                                                key={product.id}
                                                className="grid grid-cols-6 text-base gap-4 w-full border rounded-md p-4 bg-white shadow-sm mb-4 items-center"
                                            >
                                                {/* Supplier Name */}
                                                <div className="font-semibold text-md  text-center ">
                                                    {product.supplier.name}
                                                </div>

                                                {/* Product Name */}
                                                <div className="font-semibold text-md text-center">
                                                    {product.name}
                                                </div>

                                                {/* Price */}
                                                <div className="flex flex-col items-center space-y-1 ">
                                                    <InputLabel
                                                        htmlFor={`price-${index}`}
                                                        value="Price"
                                                    />
                                                    <h4
                                                        id={`price-${index}`}
                                                        className="text-gray-700 font-medium"
                                                    >
                                                        {formatRupiah(
                                                            product.selling_price,
                                                        )}
                                                    </h4>
                                                </div>

                                                {/* Quantity */}
                                                <div className="flex flex-col items-center space-y-1 ">
                                                    <InputLabel
                                                        htmlFor={`quantity-${index}`}
                                                        value="Quantity"
                                                    />
                                                    <div className="flex flex-row items-center gap-2">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            className="w-8 h-8"
                                                            onClick={() =>
                                                                handleQuantityChange(
                                                                    index,
                                                                    product.quantity -
                                                                        1,
                                                                )
                                                            }
                                                            disabled={
                                                                product.quantity <=
                                                                1
                                                            }
                                                        >
                                                            -
                                                        </Button>
                                                        <TextInput
                                                            id={`quantity-${index}`}
                                                            type="number"
                                                            min={1}
                                                            className="text-xs w-14 text-center"
                                                            value={
                                                                product.quantity
                                                            }
                                                            onChange={(e) =>
                                                                handleQuantityChange(
                                                                    index,
                                                                    parseInt(
                                                                        e.target
                                                                            .value,
                                                                    ),
                                                                )
                                                            }
                                                            required
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            className="w-8 h-8"
                                                            onClick={() =>
                                                                handleQuantityChange(
                                                                    index,
                                                                    product.quantity +
                                                                        1,
                                                                )
                                                            }
                                                        >
                                                            +
                                                        </Button>
                                                    </div>
                                                    <InputError className="mt-1 text-red-500" />
                                                </div>

                                                {/* Total Price */}
                                                <div className="flex flex-col items-center space-y-1">
                                                    <InputLabel
                                                        htmlFor={`totalPrice-${index}`}
                                                        value="Total"
                                                    />
                                                    <h4
                                                        id={`totalPrice-${index}`}
                                                        className="text-gray-700 font-medium"
                                                    >
                                                        {formatRupiah(
                                                            product.total_price,
                                                        )}
                                                    </h4>
                                                </div>

                                                {/* Delete Button */}
                                                <div className="flex justify-center">
                                                    <Button
                                                        variant="destructive"
                                                        className="bg-red-500 text-white p-3 rounded-md 1"
                                                        onClick={() =>
                                                            handleDelete(index)
                                                        }
                                                    >
                                                        <img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBjbGFzcz0ibHVjaWRlIGx1Y2lkZS10cmFzaC0yIj48cGF0aCBkPSJNMyA2aDE4Ii8+PHBhdGggZD0iTTE5IDZ2MTRjMCAxLTEgMi0yIDJIN2MtMSAwLTItMS0yLTJWNiIvPjxwYXRoIGQ9Ik04IDZWNGMwLTEgMS0yIDItMmg0YzEgMCAyIDEgMiAydjIiLz48bGluZSB4MT0iMTAiIHgyPSIxMCIgeTE9IjExIiB5Mj0iMTciLz48bGluZSB4MT0iMTQiIHgyPSIxNCIgeTE9IjExIiB5Mj0iMTciLz48L3N2Zz4=" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )
                                    ),
                                )
                            )}
                        </div>
                    </div>
                    {/* Right Section */}
                    <div className="w-full lg:w-[30%] space-y-4">
                        {/* Submit Button Card */}
                        <div className="rounded-lg bg-white border p-4 space-y-4">
                            <div>
                                <ButtonWithAlert
                                    formData={{
                                        items: cart,
                                    }}
                                    resetForm={() => {
                                        setCart([]);
                                        setTemp({ barcode: "" });
                                    }}
                                    refresh={fetchHistory}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </Authenticated>
    );
}
