import InputError from "@/Components/InputError";
import BarcodeCard from "@/Components/ProductSelling/BarcodeCard";
import CloseSession from "@/Components/ProductSelling/CloseSession/CloseSession";
import HistoryDrawer from "@/Components/ProductSelling/HistoryDrawer";
import Item from "@/Components/ProductSelling/ItemCart/Item";
import TemplateMoneyButtons from "@/Components/ProductSelling/TemplateAmount/TemplateMoneyButtons";
import ButtonWithAlert from "@/Components/SellingTransaction/ConfirmButton";
import TextInput from "@/Components/TextInput";
import PaymentMethod from "@/Data/Json/PaymentMethod.json";
import { useToast } from "@/hooks/use-toast";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
import { Check, ShoppingBasket } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function Index({ session, session_id, auth }) {
    const barcodeInputRef = useRef(null);
    const { toast } = useToast();
    const [optionPayment, setOptionPayment] = useState([]);
    const [selectedPayment, setSelectedPayment] = useState("");
    const [cart, setCart] = useState([]);
    const [totalPayment, setTotalPayment] = useState(0);
    const [amountReceived, setAmountReceived] = useState(0);
    const [products, setProducts] = useState([]);
    const [refund, setRefund] = useState(0);
    const [temp, setTemp] = useState({
        barcode: "",
    });
    const [errors, setErrors] = useState({
        cart: "",
        barcode: "",
        quantity: "",
        amount_received: "",
        payment_method: "",
    });
    const [loading, setLoading] = useState(false);
    const [productLoading, setProductLoading] = useState(false);

    const fetchProducts = async () => {
        setProductLoading(true);
        try {
            const response = await axios.get(route("api.product.fetch"));
            // console.log(response);
            setProducts(response.data);
        } catch (error) {
            console.error("Error fetching products:", error);
        } finally {
            setProductLoading(false);
        }
    };

    // const addToCart = (product) => {
    //     setCart((prevCart) => {
    //         const existingProduct = prevCart.find(
    //             (item) => item.id === product.id,
    //         );

    //         if (existingProduct) {
    //             // Check if the quantity in the cart is already equal to the available stock
    //             if (existingProduct.quantity >= product.stock_quantity) {
    //                 toast({
    //                     title: "Limit Reached",
    //                     description: `You cannot add more of "${product.name}". Stock available: ${product.stock_quantity}`,
    //                     variant: "destructive",
    //                     duration: 2000,
    //                 });
    //                 return prevCart; // Return unchanged cart if stock exceeded
    //             }

    //             // If the product already exists and stock is available, increase the quantity and update total price
    //             return prevCart.map((item) =>
    //                 item.id === product.id
    //                     ? {
    //                           ...item,
    //                           quantity: item.quantity + 1,
    //                           total_price:
    //                               (item.quantity + 1) * item.selling_price,
    //                       }
    //                     : item,
    //             );
    //         }

    //         // If it's a new product, check if stock is available
    //         if (product.stock_quantity > "0") {
    //             return [
    //                 ...prevCart,
    //                 {
    //                     ...product,
    //                     quantity: 1,
    //                     total_price: product.selling_price,
    //                 },
    //             ];
    //         }

    //         return prevCart; // Return unchanged cart if out of stock
    //     });
    //     calculateTotalPayment();
    // };

    const addToCart = (product) => {
        if (!product || !product.id || !product.stock_quantity) {
            console.error("Invalid product object:", product);
            return; // Abort if the product object is invalid
        }

        setCart((prevCart) => {
            const existingProduct = prevCart.find(
                (item) => item.id === product.id,
            );

            if (existingProduct) {
                // Check if the quantity in the cart is already equal to the available stock
                if (existingProduct.quantity >= product.stock_quantity) {
                    toast({
                        title: "Limit Reached",
                        description: `You cannot add more of "${product.name}". Stock available: ${product.stock_quantity}`,
                        variant: "destructive",
                        duration: 2000,
                    });
                    return prevCart; // Return unchanged cart if stock exceeded
                }

                // If the product already exists and stock is available, increase the quantity and update total price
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

            // If it's a new product, check if stock is available
            if (product.stock_quantity > 0) {
                return [
                    ...prevCart,
                    {
                        ...product,
                        quantity: 1,
                        total_price: product.selling_price,
                    },
                ];
            }

            console.warn(`Product "${product.name}" is out of stock.`);
            return prevCart; // Return unchanged cart if out of stock
        });
        calculateTotalPayment();
    };

    // const addToCart = (product) => {
    //     setCart((prevCart) => {
    //         const existingProduct = prevCart.find(
    //             (item) => item.id === product.id,
    //         );

    //         if (existingProduct) {
    //             // If the product already exists, ensure it doesn't exceed stock quantity
    //             if (existingProduct.quantity < product.stock_quantity) {
    //                 return prevCart.map((item) =>
    //                     item.id === product.id
    //                         ? {
    //                               ...item,
    //                               quantity: item.quantity + 1,
    //                               total_price:
    //                                   (item.quantity + 1) * item.selling_price,
    //                           }
    //                         : item,
    //                 );
    //             }
    //             return prevCart; // Return unchanged cart if stock exceeded
    //         }

    //         // If it's a new product, add it to the cart
    //         if (product.stock_quantity > 0) {
    //             return [
    //                 ...prevCart,
    //                 {
    //                     ...product,
    //                     quantity: 1,
    //                     total_price: product.selling_price,
    //                 },
    //             ];
    //         }

    //         return prevCart; // Return unchanged cart if out of stock
    //     });
    //     calculateTotalPayment();
    // };

    const handleQuantityChange = (id, quantity) => {
        if (quantity < 1) return; // Prevent invalid quantity

        setCart((prevCart) => {
            const productExists = prevCart.find((item) => item.id === id);
            if (!productExists) {
                console.error(`Product with ID ${id} not found in cart.`);
                return prevCart; // Return unchanged cart if product doesn't exist
            }

            return prevCart.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          quantity,
                          total_price: quantity * item.selling_price,
                      }
                    : item,
            );
        });
        calculateTotalPayment();
    };

    const handleDelete = (id) => {
        setCart((prevCart) => {
            const productExists = prevCart.some((item) => item.id === id);
            if (!productExists) {
                console.error(`Product with ID ${id} not found in cart.`);
                return prevCart; // Return unchanged cart if product doesn't exist
            }

            return prevCart.filter((item) => item.id !== id);
        });
        calculateTotalPayment();
    };

    // Function to handle amount received from buyer
    const handleAmountReceived = (e) => {
        const receivedAmount =
            parseFloat(e.target.value.replace(/Rp\s?|,/g, "")) || 0;
        setAmountReceived(receivedAmount);
        setRefund(receivedAmount - totalPayment);
    };

    // Functio to total amount buyer have to pay
    const calculateTotalPayment = () => {
        const total = cart.reduce(
            (total, product) => total + parseFloat(product.total_price),
            0,
        );
        setTotalPayment(total); // Update state with the new total
    };

    // function to handle payment method
    const handlePaymentMethodChange = (value: string | null) => {
        setSelectedPayment(value);
        if (value === "2" || value === "3") {
            // For Tf via BCA or QRIS
            setAmountReceived(totalPayment);
            setRefund(0); // No refund when total payment matches amount received
        } else if (value === "1") {
            // For cash/tunai
            setAmountReceived(0);
            setRefund(0); // Reset refund for cash
        }
    };

    const fetchProductDetails = async (barcode) => {
        try {
            const response = await axios.get(
                route("api.product.item", barcode),
            );
            console.log("Response", response);
            const product = response.data.transactions.original;

            if (response.status == 200) {
                toast({
                    title: "Success",
                    description: "Stock Available: " + product.stock_quantity,
                    duration: 2000,
                });
            }

            // If product quantity = 0, show error message
            if (product.stock_quantity === "0") {
                // Show error toast
                return toast({
                    title: "Error",
                    description: `Product ${product.name} is out of stock`,
                    variant: "destructive",
                    duration: 2000,
                });
            }

            if (product.is_selling === "0") {
                return toast({
                    title: "Error",
                    description: `Product ${product.name} is not selling`,
                    variant: "destructive",
                    duration: 2000,
                });
            }

            // Create a product object to add to the cart
            const newProduct = {
                barcode: product.barcode,
                id: product.id, // assuming `id` is the product identifier
                name: product.name,
                selling_price: product.selling_price,
                quantity: 1, // default quantity
                stock_quantity: product.stock_quantity,
                total_price: parseFloat(product.selling_price), // initial total price is price * quantity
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
    };

    useEffect(() => {
        const methods = PaymentMethod.methods || [];
        setOptionPayment(methods);
        // fetchProducts();
        refocus();
    }, []);

    // console.log(session);
    useEffect(() => {
        handlePaymentMethodChange(selectedPayment);
        calculateTotalPayment();
    }, [cart]);

    useEffect(() => {
        setRefund(amountReceived - totalPayment);
    }, [amountReceived, totalPayment]);
    return (
        <Authenticated user={auth.user}>
            <Head title="Product Selling" />

            {/* 1st Row */}
            <div className="p-4 flex justify-between gap-4">
                {/* Total Product */}
                <div className="relative border border-black p-2 rounded-md inline-block">
                    <ShoppingBasket />
                    <span className="absolute -top-3 -right-3 bg-red-500 text-white text-sm font-bold px-2 py-1 rounded-full">
                        {cart.reduce(
                            (total, product) => total + product.quantity,
                            0,
                        )}
                    </span>
                </div>

                {/* <div className="fixed top-5 left-12 z-50 border border-black p-2 rounded-md bg-red-500 shadow-md">
                    <ShoppingBasket color="white" size={32} />
                    <span className="absolute -top-4 -right-4 bg-white text-red-500 border border-black font-bold px-2 py-1 rounded-full">
                        {cart.reduce(
                            (total, product) => total + product.quantity,
                            0,
                        )}
                    </span>
                </div> */}

                {/* Session Name */}
                <div className="bg-primary py-2 rounded-md h-full w-full text-center text-white font-semibold">
                    {session_id.name}
                </div>

                {/* History */}
                <HistoryDrawer session={session} user_id={auth.user.id} />

                {/* Close Session */}
                <CloseSession
                    session_id={session_id.id}
                    user_id={auth.user.id}
                />
            </div>
            {/* 2nd Row */}
            <div className="px-4 flex flex-col justify-between md:flex-row gap-4">
                <div className="rounded-lg bg-white border p-4 w-full">
                    {/* Barcode */}
                    <BarcodeCard
                        barcodeInputRef={barcodeInputRef}
                        onBarcodeSubmit={fetchProductDetails}
                        loading={loading}
                        refocus={refocus}
                    />
                </div>
            </div>
            {/* 3rd Row */}
            <form autoComplete="off">
                <div className="w-full my-4 gap-4 flex justify-between px-4 flex-col ">
                    {/* Left Section */}
                    <div className="w-full rounded-lg bg-white border p-4">
                        {/* Card Heading */}
                        <div className="flex flex-row items-center gap-4 font-medium text-xl text-muted-foreground leading-none mb-4">
                            <div>Cart</div>
                            <div className="relative border border-black p-2 rounded-md inline-block">
                                <ShoppingBasket />
                                <span className="absolute -top-3 -right-3 bg-red-500 text-white text-sm font-bold px-2 py-1 rounded-full">
                                    {cart.reduce(
                                        (total, product) =>
                                            total + product.quantity,
                                        0,
                                    )}
                                </span>
                            </div>
                        </div>
                        <div className="max-h-[300px] flex flex-row space-x-4 overflow-x-auto">
                            {cart.length === 0 ? (
                                <div className="text-gray-300 font-medium m-auto text-center">
                                    No item here, please add using scanner or
                                    input barcode in Barcode Field
                                </div>
                            ) : (
                                cart.map((product) => (
                                    <Item
                                        key={product.id}
                                        product={product}
                                        formatRupiah={formatRupiah}
                                        handleQuantityChange={
                                            handleQuantityChange
                                        }
                                        handleDelete={handleDelete}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                    {/* Right Section */}
                    <div className="w-full  space-y-4">
                        {/* Total Payment Card */}
                        <div className="rounded-lg bg-white border p-4 space-y-4 text-2xl">
                            <h4 className="font-medium text-xl text-muted-foreground  leading-none mb-2">
                                Payment
                            </h4>
                            {/* Total Product */}
                            {/* <div className="flex justify-between items-center font-bold gap-2"> */}
                            {/* Total Kind of product */}
                            {/* <div className="flex flex-row justify-between w-full items-center rounded-lg px-2 py-[10px] bg-secondary">
                                    <span>Product:</span>
                                    <span>{cart.length}</span>
                                </div> */}
                            {/* Total Product */}
                            {/* <div className="flex flex-row justify-between w-full items-center rounded-lg px-2 py-[10px] bg-secondary border-2 border-primary">
                                    <h5>Total Product:</h5>
                                    <span>
                                        {cart.reduce(
                                            (total, product) =>
                                                total + product.quantity,
                                            0,
                                        )}
                                    </span>
                                </div> */}
                            {/* </div> */}
                            {/* Amount to Pay */}
                            <div className="flex justify-between gap-2 items-center">
                                <div className="flex justify-between gap-4 items-center font-semibold">
                                    <div>Total Product</div>
                                    <div className="w-16 h-12 flex items-center justify-center p-2 border-4 border-red-600 rounded-lg">
                                        {cart.reduce(
                                            (total, product) =>
                                                total + product.quantity,
                                            0,
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-between gap-4 items-center font-semibold">
                                    <div className="min-w-fit">
                                        Amount to Pay
                                    </div>
                                    <div className="min-w-48 h-12 flex items-center justify-end p-2 border-4 border-red-600 rounded-lg">
                                        {formatRupiah(totalPayment)}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div className="mt-4 flex justify-between gap-4 font-semibold">
                                    {optionPayment.map((method) => (
                                        <button
                                            key={method.id}
                                            type="button"
                                            onClick={() =>
                                                handlePaymentMethodChange(
                                                    method.id.toString(),
                                                )
                                            }
                                            className={`${
                                                selectedPayment ===
                                                method.id.toString()
                                                    ? "bg-primary text-secondary"
                                                    : "bg-secondary text-primary"
                                            } px-2 py-4 rounded-lg w-full flex flex-row justify-center relative text-xl`}
                                        >
                                            {method.name}
                                            {selectedPayment ===
                                                method.id.toString() && (
                                                <Check
                                                    color="#20c200"
                                                    className="absolute -top-3 -right-3 bg-secondary border-2 border-primary rounded-lg"
                                                    size={28}
                                                />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {selectedPayment === "1" && (
                                <>
                                    {/* Amount Received */}
                                    <div
                                        className={`flex justify-between items-center gap-2 font-semibold ${selectedPayment ? "" : "hidden"}`}
                                    >
                                        <div className="w-64">Received:</div>
                                        <TextInput
                                            id="amount_received"
                                            type="text"
                                            className="w-full h-16 border-4 border-red-600 rounded-lg text-2xl"
                                            onChange={handleAmountReceived}
                                            value={amountReceived}
                                            mask={{
                                                alias: "numeric",
                                                groupSeparator: ",",
                                                prefix: "Rp ",
                                            }}
                                            disabled={selectedPayment !== "1"}
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.amount_received}
                                        />
                                    </div>
                                    {/* Template Money Received Section */}
                                    <div>
                                        <TemplateMoneyButtons
                                            setAmountReceived={
                                                setAmountReceived
                                            }
                                        />
                                    </div>
                                    {/* Refund */}
                                    <div className="flex justify-between items-center">
                                        <h5 className="font-semibold">
                                            Refund:
                                        </h5>
                                        {refund > 0 ? (
                                            <span className="text-green-500 font-semibold">
                                                {formatRupiah(refund)}
                                            </span>
                                        ) : (
                                            <span className="text-red-500 font-semibold">
                                                {formatRupiah(refund)}
                                            </span>
                                        )}
                                    </div>
                                </>
                            )}
                            <div>
                                <ButtonWithAlert
                                    formData={{
                                        items: cart,
                                        payment_method: selectedPayment,
                                        total_payment: totalPayment,
                                        amount_received: amountReceived,
                                        refund,
                                        session_id: session_id.id,
                                    }}
                                    resetForm={() => {
                                        setCart([]);
                                        setTotalPayment(0);
                                        setAmountReceived(0);
                                        setRefund(0);
                                        setTemp({ barcode: "" });
                                        setSelectedPayment("");
                                        fetchProducts();
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </form>

            {/* <div className="px-4 my-4 ">
                <div className="rounded-lg bg-white border p-4">
                    <h4 className="font-medium text-xl text-muted-foreground leading-none mb-2">
                        Product List
                    </h4>
                    {productLoading ? (
                        <div>Loading products...</div>
                    ) : (
                        <div className="flex justify-center">
                            <Tabs
                                defaultValue={Object.keys(products)[0]}
                                className="w-full"
                            >
                                <TabsList className="w-full flex flex-wrap min-h-fit justify-between">
                                    {Object.keys(products)
                                        .sort((a, b) => a.localeCompare(b)) // Sort alphabetically
                                        .map((categoryName) => (
                                            <TabsTrigger
                                                key={categoryName}
                                                value={categoryName}
                                            >
                                                {categoryName}
                                            </TabsTrigger>
                                        ))}
                                </TabsList>
                                {Object.keys(products).map((categoryName) => (
                                    <TabsContent
                                        key={categoryName}
                                        value={categoryName}
                                    >
                                        <div className="py-4 grid xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 justify-items-center max-h-[450px] gap-4 overflow-y-auto">
                                            {products[categoryName].map(
                                                (product) => (
                                                    <ProductCard
                                                        key={product.id}
                                                        product={product}
                                                        onAddToCart={addToCart}
                                                        cart={cart}
                                                    />
                                                ),
                                            )}
                                        </div>
                                    </TabsContent>
                                ))}
                            </Tabs>
                        </div>
                    )}
                </div>
            </div> */}
        </Authenticated>
    );
}
