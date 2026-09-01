// ProductSelling/hooks/useSellingLogic.ts

import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { useMemo, useRef, useState } from "react";

export default function useSellingLogic(session_id) {
    const barcodeInputRef = useRef(null);
    const { toast } = useToast();

    const [cart, setCart] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedPayment, setSelectedPayment] = useState("");
    const [amountReceived, setAmountReceived] = useState(0);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // Derived directly from cart/amountReceived in the same render pass -
    // previously these were chained useEffects (issue #48), which left
    // totalPayment/refund stale for 1-2 render ticks after a cart change.
    const totalPayment = useMemo(
        () => cart.reduce((sum, item) => sum + Number(item.total_price || 0), 0),
        [cart],
    );
    const refund = useMemo(() => amountReceived - totalPayment, [amountReceived, totalPayment]);


    const refocus = () => barcodeInputRef.current?.focus();

    const fetchProducts = async () => {
        try {
            const response = await axios.get(route("api.product.fetch"));
            setProducts(response.data);
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed fetching product",
                variant: "destructive",
            });
        }
    };

    const formatRupiah = (value) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        })
            .format(value)
            .replace(/,00$/, ",-");

        const onSuccess = () => {
        setCart([]);
        setAmountReceived(0);
        setSelectedPayment("");
        fetchProducts();
    };


    // Takes a barcode (not a pre-fetched product object) and re-verifies
    // stock_quantity/is_selling against the API right before insert (issue
    // #50) - the caller can no longer bypass this check by passing in a
    // stale/hand-built product object.
    const addToCart = async (barcode) => {
        let p;
        try {
            const response = await axios.get(route("api.product.item", barcode));
            p = response.data.transactions;
        } catch (err) {
            toast({
                variant: "destructive",
                title: "Error",
                description: err.response?.data?.error || "Barcode tidak ditemukan",
            });
            return;
        }

        if (Number(p.stock_quantity) <= 0)
            return toast({ title: "Error", description: `${p.name} habis`, variant: "destructive" });

        if (Number(p.is_selling) === 0)
            return toast({ title: "Error", description: `${p.name} tidak dijual`, variant: "destructive" });

        // Check the limit and fire the toast here, outside setCart's
        // updater - React 18 StrictMode invokes updater functions twice in
        // dev to catch side effects, so a toast() call left inside one
        // fires twice per click (issue #30). The updater below stays pure.
        const existing = cart.find((item) => item.id === p.id);

        if (existing && existing.quantity >= Number(p.stock_quantity)) {
            toast({
                title: "Limit",
                description: `Stock hanya ${p.stock_quantity}`,
                variant: "destructive",
            });
            return;
        }

        setCart((prev) => {
            const existingInPrev = prev.find((item) => item.id === p.id);
            if (!existingInPrev)
                return [
                    ...prev,
                    {
                        barcode: p.barcode,
                        id: p.id,
                        name: p.name,
                        selling_price: p.selling_price,
                        quantity: 1,
                        stock_quantity: p.stock_quantity,
                        total_price: parseFloat(p.selling_price),
                    },
                ];

            return prev.map((item) =>
                item.id === p.id
                    ? {
                          ...item,
                          quantity: item.quantity + 1,
                          stock_quantity: p.stock_quantity,
                          total_price: (item.quantity + 1) * item.selling_price,
                      }
                    : item,
            );
        });
    };

    const handleDelete = (id) =>
        setCart((prev) => prev.filter((item) => item.id !== id));

    const handleQuantityChange = (id, quantity) =>
        setCart((prev) =>
            prev.map((item) => {
                if (item.id === id) {
                    const validQty = Math.max(1, Math.min(Number(quantity) || 1, Number(item.stock_quantity)));
                    return { ...item, quantity: validQty, total_price: validQty * item.selling_price };
                }
                return item;
            })
        );

    const handlePaymentMethodChange = (value) => {
        setSelectedPayment(value);
        if (value === "2" || value === "3") {
            setAmountReceived(totalPayment);
        } else {
            setAmountReceived(0);
        }
    };

    // addToCart now does its own fetch + validation (issue #50); this is
    // just the barcode-scan entry point that also refocuses the input.
    const fetchProductDetails = async (barcode) => {
        await addToCart(barcode);
        refocus();
    };

    return {
        barcodeInputRef,
        cart,
        products,
        selectedPayment,
        totalPayment,
        amountReceived,
        refund,

        // functions
        addToCart,
        handleDelete,
        handleQuantityChange,
        handlePaymentMethodChange,
        fetchProductDetails,
        setAmountReceived,
        fetchProducts,
        refocus,
        setSelectedPayment,
        setCart,

        // NEW
        formatRupiah,
        errors,
        onSuccess,
            session_id,
        loading,
    };
}
