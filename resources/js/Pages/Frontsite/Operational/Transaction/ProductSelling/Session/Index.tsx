// ProductSelling/index.tsx

import BarcodeScanner from "@/Components/ProductSelling/BarcodeScanner";
import CartSection from "@/Components/ProductSelling/CartSection";
import HeaderBar from "@/Components/ProductSelling/HeaderBar";
import useSellingLogic from "@/Components/ProductSelling/hooks/useSellingLogic";
import PaymentSection from "@/Components/ProductSelling/PaymentSection";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";

export default function Index({ session, session_id, auth }) {
    const logic = useSellingLogic(session_id);

    return (
        <Authenticated user={auth.user}>
            <Head title="Product Selling" />

            <HeaderBar
                session={session}
                session_id={session_id}
                user={auth.user}
            />

            <div className="px-4 flex gap-4">
                <BarcodeScanner {...logic} />
            </div>

            <form autoComplete="off">
                <div className="w-full my-4 gap-4 flex justify-between px-4">
                    <CartSection {...logic} />
                    <PaymentSection {...logic} />
                </div>
            </form>
        </Authenticated>
    );
}
