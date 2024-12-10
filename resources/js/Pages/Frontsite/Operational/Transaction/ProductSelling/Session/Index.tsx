import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import BarcodeCard from "@/Components/ProductSelling/BarcodeCard";
import CloseSession from "@/Components/ProductSelling/CloseSession/CloseSession";
import HistoryDrawer from "@/Components/ProductSelling/HistoryDrawer";
import TemplateMoneyButtons from "@/Components/ProductSelling/TemplateAmount/TemplateMoneyButtons";
import ButtonWithAlert from "@/Components/SellingTransaction/ConfirmButton";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import PaymentMethod from "@/Data/Json/PaymentMethod.json";
import { useToast } from "@/hooks/use-toast";
import SellingLayout from "@/Layouts/SellingLayout";
import { Head } from "@inertiajs/react";
import axios from "axios";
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

    const addToCart = (product) => {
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
            if (product.stock_quantity > "0") {
                return [
                    ...prevCart,
                    {
                        ...product,
                        quantity: 1,
                        total_price: product.selling_price,
                    },
                ];
            }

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
        calculateTotalPayment();
    };

    const handleDelete = (index: number) => {
        // Remove the product from the cart
        setCart((prevCart) => {
            const updatedCart = [...prevCart];
            updatedCart.splice(index, 1);
            return updatedCart;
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
        console.log(value);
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
        <SellingLayout user={auth.user}>
            <Head title="Product Selling" />

            {/* 1st Row */}
            <div className="p-4">
                {/* Session Name */}
                <div className="bg-primary py-2 rounded-lg h-full w-full text-center text-white font-semibold">
                    {session_id.name}
                </div>
            </div>
            {/* 2nd Row */}
            <div className="px-4 flex flex-col justify-between md:flex-row gap-4">
                <div className="rounded-lg bg-white border p-4 sm:w-full md:w-[80%]">
                    {/* Barcode */}
                    <BarcodeCard
                        barcodeInputRef={barcodeInputRef}
                        onBarcodeSubmit={fetchProductDetails}
                        loading={loading}
                        refocus={refocus}
                    />
                </div>
                <div className="flex justify-between rounded-lg bg-white border p-4 gap-4 sm:w-full md:w-[20%]">
                    {/* History */}
                    <HistoryDrawer session={session} user_id={auth.user.id} />
                    {/* Close Session */}
                    <CloseSession
                        session_id={session_id.id}
                        user_id={auth.user.id}
                    />
                </div>
            </div>
            {/* 3rd Row */}
            <form autoComplete="off">
                <div className="w-full my-4 gap-4 flex justify-between px-4 flex-col lg:flex-row ">
                    {/* Left Section */}
                    <div className="w-full lg:w-[60%] rounded-lg bg-white border p-4">
                        {/* Card Heading */}
                        <h4 className="font-medium text-xl text-muted-foreground leading-none mb-2">
                            Cart
                        </h4>
                        <div className="max-h-[400px] overflow-y-auto">
                            {cart.length === 0 ? (
                                <div className="flex justify-center items-center">
                                    <div className="text-gray-300 font-medium my-auto">
                                        No item here, please add using scanner
                                        or input barcode in Barcode Field
                                    </div>
                                </div>
                            ) : (
                                cart.map((product, index) => (
                                    <div
                                        key={product.id}
                                        className="grid grid-cols-5 gap-4 w-full border rounded-md p-4 bg-white shadow-sm mb-4 items-center"
                                    >
                                        {/* Item Properties */}
                                        <div className="text-lg font-semibold col-span-1 text-center">
                                            {product.name}
                                        </div>

                                        {/* Price */}
                                        <div className="flex flex-col items-center space-y-1 col-span-1">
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
                                        <div className="flex flex-col items-center space-y-1 col-span-1">
                                            <InputLabel
                                                htmlFor={`quantity-${index}`}
                                                value="Quantity"
                                            />
                                            <div className="flex flex-row items-center gap-2">
                                                <button
                                                    type="button"
                                                    className="w-8 h-8 rounded-lg border disabled:opacity-25"
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            index,
                                                            product.quantity -
                                                                1,
                                                        )
                                                    }
                                                    disabled={
                                                        product.quantity <= 1
                                                    }
                                                >
                                                    -
                                                </button>
                                                <TextInput
                                                    id={`quantity-${index}`}
                                                    type="number"
                                                    min={1}
                                                    className="text-xs w-14 text-center"
                                                    value={product.quantity}
                                                    onChange={(e) =>
                                                        handleQuantityChange(
                                                            index,
                                                            parseInt(
                                                                e.target.value,
                                                            ),
                                                        )
                                                    }
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    className={`w-8 h-8 text-white rounded-lg border ${product.stock_quantity <= product.quantity ? "bg-red-500" : "bg-green-500"}`}
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            index,
                                                            product.quantity +
                                                                1,
                                                        )
                                                    }
                                                    disabled={
                                                        product.stock_quantity <=
                                                        product.quantity
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <InputError className="mt-1 text-red-500" />
                                        </div>

                                        {/* Total Price */}
                                        <div className="flex flex-col items-center space-y-1 col-span-1">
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
                                        <div className="flex justify-end col-span-1">
                                            <Button
                                                variant="destructive"
                                                className="bg-red-500 text-white px-4 py-2 rounded-md"
                                                onClick={() =>
                                                    handleDelete(index)
                                                }
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                    {/* Right Section */}
                    <div className="w-full lg:w-[40%] space-y-4">
                        {/* Total Payment Card */}
                        <div className="rounded-lg bg-white border p-4 space-y-4">
                            <h4 className="font-medium text-xl text-muted-foreground  leading-none mb-2">
                                Payment
                            </h4>
                            {/* Total Product */}
                            <div className="flex justify-between items-center text-lg font-semibold gap-2">
                                {/* Total quantity of each product */}
                                <div className="flex flex-row justify-between w-full rounded-lg p-2 bg-secondary border-2 border-primary">
                                    <h5>Total Item:</h5>
                                    <span>
                                        {/* Count total product here */}
                                        {cart.reduce(
                                            (total, product) =>
                                                total + product.quantity,
                                            0,
                                        )}
                                    </span>
                                </div>
                                {/* Total Kind of product */}
                                <div className="flex flex-row justify-between w-full rounded-lg p-2 bg-secondary border-2 border-primary">
                                    <h5>Total Product:</h5>
                                    <span>{cart.length}</span>
                                </div>
                            </div>
                            {/* Amount to Pay */}
                            <div className="flex justify-between items-center text-lg font-semibold">
                                <h5>Amount to Pay:</h5>
                                <div className="w-32 text-right p-2 border-2 border-red-600 rounded-lg">
                                    {formatRupiah(totalPayment)}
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
                                                    ? "bg-green-500 text-secondary"
                                                    : "bg-secondary text-primary"
                                            } px-2 py-4 rounded-lg w-full flex flex-row justify-center`}
                                        >
                                            {method.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {selectedPayment === "1" && (
                                <>
                                    {/* Amount Received */}
                                    <div
                                        className={`flex justify-between items-center font-semibold text-lg ${selectedPayment ? "" : "hidden"}`}
                                    >
                                        <h5>Received:</h5>
                                        <TextInput
                                            id="amount_received"
                                            type="text"
                                            className="w-32 h-12 text-lg border-2 border-red-600"
                                            onChange={handleAmountReceived}
                                            value={amountReceived}
                                            mask={{
                                                alias: "numeric",
                                                groupSeparator: ",",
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
                                    <div className="flex justify-between items-center text-lg">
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
                                        setSelectedPayment(null);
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
        </SellingLayout>
    );
}
