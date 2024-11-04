import InputError from "@/Components/InputError";
import TextInput from "@/Components/TextInput";
import { useRef, useState } from "react";

export default function BarcodeCard({ onBarcodeSubmit, loading }) {
    const barcodeInputRef = useRef(null);
    const [tempBarcode, setTempBarcode] = useState("");
    const [errors, setErrors] = useState("");

    const handleBarcodeChange = (e) => {
        setTempBarcode(e.target.value);
    };

    const handleBarcodeKeyPress = async (e) => {
        if (e.key === "Enter" && tempBarcode.trim()) {
            try {
                await onBarcodeSubmit(tempBarcode); // Pass tempBarcode here
                setTempBarcode(""); // Clear input after successful submission
            } catch (error) {
                setErrors("Failed to process the barcode. Try again.");
            } finally {
                barcodeInputRef.current?.focus();
            }
        }
    };

    return (
        <div className="rounded-lg bg-white border p-4">
            <h4 className="font-medium text-xl text-muted-foreground leading-none mb-2">
                Barcode
            </h4>
            <div>
                <TextInput
                    id="barcode"
                    type="text"
                    inputMode="numeric"
                    className="mt-1 block w-full"
                    value={tempBarcode}
                    onChange={handleBarcodeChange}
                    onKeyDown={handleBarcodeKeyPress} // Trigger on Enter key press
                    placeholder="Input the barcode or use scanner..."
                    ref={barcodeInputRef}
                    disabled={loading}
                />
                <InputError className="mt-2" message={errors} />
            </div>
        </div>
    );
}
