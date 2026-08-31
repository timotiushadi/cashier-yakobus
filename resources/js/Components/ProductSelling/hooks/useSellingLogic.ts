// ProductSelling/hooks/useSellingLogic.ts

import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { useEffect, useRef, useState } from "react";

export default function useSellingLogic(session_id) {
    const barcodeInputRef = useRef(null);
    const { toast } = useToast();

    const [cart, setCart] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedPayment, setSelectedPayment] = useState("");
    const [totalPayment, setTotalPayment] = useState(0);
    const [amountReceived, setAmountReceived] = useState(0);
    const [refund, setRefund] = useState(0);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);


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
        setTotalPayment(0);
        setAmountReceived(0);
        setRefund(0);
        setSelectedPayment("");
        fetchProducts();
    };


    const addToCart = (product) => {
        // Check the limit and fire the toast here, outside setCart's
        // updater - React 18 StrictMode invokes updater functions twice in
        // dev to catch side effects, so a toast() call left inside one
        // fires twice per click (issue #30). The updater below stays pure.
        const existing = cart.find((item) => item.id === product.id);

        if (existing && existing.quantity >= product.stock_quantity) {
            toast({
                title: "Limit",
                description: `Stock hanya ${product.stock_quantity}`,
                variant: "destructive",
            });
            return;
        }

        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (!existing)
                return [...prev, { ...product, quantity: 1, total_price: product.selling_price }];

            return prev.map((item) =>
                item.id === product.id
                    ? { ...item, quantity: item.quantity + 1, total_price: (item.quantity + 1) * item.selling_price }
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
            setRefund(0);
        } else {
            setAmountReceived(0);
            setRefund(0);
        }
    };

    const fetchProductDetails = async (barcode) => {
        try {
            const response = await axios.get(route("api.product.item", barcode));
            const p = response.data.transactions;

            if (Number(p.stock_quantity) <= 0)
                return toast({ title: "Error", description: `${p.name} habis`, variant: "destructive" });

            if (Number(p.is_selling) === 0)
                return toast({ title: "Error", description: `${p.name} tidak dijual`, variant: "destructive" });

            addToCart({
                barcode: p.barcode,
                id: p.id,
                name: p.name,
                selling_price: p.selling_price,
                quantity: 1,
                stock_quantity: p.stock_quantity,
                total_price: parseFloat(p.selling_price),
            });
        } catch (err) {
            toast({
                variant: "destructive",
                title: "Error",
                description: err.response?.data?.error || "Barcode tidak ditemukan",
            });
        }
        refocus();
    };

    useEffect(() => {
        const total = cart.reduce((sum, item) => sum + Number(item.total_price || 0), 0);
        setTotalPayment(total);
    }, [cart]);

    useEffect(() => {
        setRefund(amountReceived - totalPayment);
    }, [amountReceived, totalPayment]);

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
