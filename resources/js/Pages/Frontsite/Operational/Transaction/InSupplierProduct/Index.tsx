import BarcodeCard from "@/Components/InSupplierProductTransaction/BarcodeCard";
import ButtonWithAlert from "@/Components/InSupplierProductTransaction/ConfirmButton";
import HistoryCard from "@/Components/InSupplierProductTransaction/HistoryCard";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/Components/ui/accordion";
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
            const product = response.data.transactions;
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
                    no: product.supplier.no,
                    name: product.supplier.name,
                },
                barcode: product.barcode,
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
        // fetchHistory();
        refocus();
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
        if (barcodeInputRef.current) {
            console.log("Focusing barcode input");
            barcodeInputRef.current.focus();
        } else {
            console.log("barcodeInputRef.current is null");
        }
    };

    useEffect(() => {
        refocus();
        fetchHistory();
    }, []);

    return (
        <Authenticated user={auth.user}>
            <Head title="Today Procurement" />

            {history.length > 0 && (
                <Accordion
                    type="single"
                    collapsible
                    className="px-4 mb-4 w-full max-h-[500px] overflow-y-auto"
                >
                    <AccordionItem
                        value={new Date().toLocaleDateString("id-ID")}
                    >
                        <AccordionTrigger>
                            <div className=" w-full rounded-lg bg-white p-4 text-center">
                                <div className="font-semibold text-lg bg-primary text-white py-2 px-4 mb-2 rounded-lg">
                                    {/* TOday by date history */}
                                    History -{" "}
                                    {new Date().toLocaleDateString("id-ID")}
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-4 space-y-6">
                            <div className="w-full flex flex-row gap-2 overflow-x-auto">
                                {history.map((item, index) => (
                                    <HistoryCard
                                        item={item}
                                        refresh={fetchHistory}
                                    />
                                ))}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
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
                <div
                    className="
                        w-full mb-4 gap-4 px-4 
                        flex flex-col lg:flex-row
                        md:flex-row md:items-stretch"
                >
                    {/* Left Section */}
                    <div
                        className="
                        w-full lg:w-[70%] md:w-[80%]
                        rounded-lg bg-white border p-4
                        shadow-sm flex flex-col"
                    >
                        {/* Card Heading */}
                        <h4 className="font-medium text-center text-xl text-muted-foreground leading-none mb-3">
                            List
                        </h4>

                        {/* List Items - Compact Horizontal Scroll */}
                        <div
                            className="
                            flex gap-4 py-2 px-1 overflow-x-auto
                            scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100
                            md:flex-row md:overflow-x-auto"
                        >
                            {cart.length === 0 ? (
                                <div className="flex justify-center items-center w-full min-h-[180px] md:min-h-[250px]">
                                    <h4 className="text-gray-400 font-medium text-center">
                                        No item here — please scan or input a
                                        barcode.
                                    </h4>
                                </div>
                            ) : (
                                cart.map(
                                    (product, index) => (
                                        console.log(product),
                                        (
                                            <div
                                                key={product.id}
                                                className="min-w-[180px] max-w-[200px]
                                                md:w-[calc(33.333%-1rem)] 
                                                flex-shrink-0 bg-white border rounded-lg
                                                shadow-sm hover:shadow-md
                                                transition-all p-3"
                                            >
                                                {/* Header */}
                                                <div className="flex flex-col items-center mb-2 border-b pb-1">
                                                    <h4 className="font-semibold text-sm p-2 rounded-lg truncate bg-red-600 text-white">
                                                        {product.name}
                                                    </h4>
                                                    <span className="text-xs text-gray-500 truncate max-w-24">
                                                        {product.supplier.name}
                                                    </span>
                                                </div>

                                                {/* Barcode */}
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-gray-500">
                                                        Barcode:
                                                    </span>
                                                    <span className="font-mono text-[12px] bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                                                        {product.barcode}
                                                    </span>
                                                </div>

                                                {/* Price & Quantity */}
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-500">
                                                            Price:
                                                        </span>
                                                        <span className="font-medium">
                                                            {formatRupiah(
                                                                product.selling_price,
                                                            )}
                                                        </span>
                                                    </div>

                                                    <div className="flex justify-between items-center">
                                                        <span className="text-gray-500">
                                                            Qty:
                                                        </span>
                                                        <div className="flex items-center gap-2">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="w-6 h-6 text-xs"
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
                                                            <input
                                                                type="number"
                                                                min={1}
                                                                value={
                                                                    product.quantity
                                                                }
                                                                onChange={(e) =>
                                                                    handleQuantityChange(
                                                                        index,
                                                                        parseInt(
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        ),
                                                                    )
                                                                }
                                                                className="w-10 text-center border rounded text-xs py-0.5"
                                                            />
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="w-6 h-6 text-xs"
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
                                                    </div>

                                                    <div className="flex justify-between border-t pt-2">
                                                        <span className="text-gray-500">
                                                            Total:
                                                        </span>
                                                        <span className="font-semibold text-gray-800">
                                                            {formatRupiah(
                                                                product.total_price,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Delete Button */}
                                                <div className="flex justify-end mt-3">
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        className="bg-red-500 text-white px-2 py-1 flex items-center gap-1"
                                                        onClick={() =>
                                                            handleDelete(index)
                                                        }
                                                    >
                                                        <img
                                                            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBjbGFzcz0ibHVjaWRlIGx1Y2lkZS10cmFzaC0yIj48cGF0aCBkPSJNMyA2aDE4Ii8+PHBhdGggZD0iTTE5IDZ2MTRjMCAxLTEgMi0yIDJIN2MtMSAwLTItMS0yLTJWNiIvPjxwYXRoIGQ9Ik04IDZWNGMwLTEgMS0yIDItMmg0YzEgMCAyIDEgMiAydjIiLz48bGluZSB4MT0iMTAiIHgyPSIxMCIgeTE9IjExIiB5Mj0iMTciLz48bGluZSB4MT0iMTQiIHgyPSIxNCIgeTE9IjExIiB5Mj0iMTciLz48L3N2Zz4="
                                                            className="w-4 h-4"
                                                            alt="delete"
                                                        />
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
                    <div className="w-full lg:w-[30%] md:w-[20%] flex flex-col">
                        <div className="rounded-lg bg-white border p-4 space-y-4 shadow-sm h-full flex flex-col justify-center">
                            <ButtonWithAlert
                                formData={{ items: cart }}
                                resetForm={() => {
                                    setCart([]);
                                    setTemp({ barcode: "" });
                                }}
                                refresh={fetchHistory}
                            />
                        </div>
                    </div>
                </div>
            </form>
        </Authenticated>
    );
}
