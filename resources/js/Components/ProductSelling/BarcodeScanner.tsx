// components/BarcodeScanner.tsx

import BarcodeCard from "@/Components/ProductSelling/BarcodeCard";

export default function BarcodeScanner({
    barcodeInputRef,
    fetchProductDetails,
    loading,
    refocus,
}) {
    return (
        <div className="rounded-md bg-white border p-4 w-full">
            <BarcodeCard
                barcodeInputRef={barcodeInputRef}
                onBarcodeSubmit={fetchProductDetails}
                loading={loading}
                refocus={refocus}
            />
        </div>
    );
}
