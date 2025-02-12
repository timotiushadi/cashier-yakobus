import InputError from "@/Components/InputError";
import TextInput from "@/Components/TextInput";
import { toast } from "@/hooks/use-toast";
import { Delete, Keyboard, ScanBarcode, ScanSearch } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";

export default function BarcodeCard({
    barcodeInputRef,
    onBarcodeSubmit,
    loading,
    refocus,
}) {
    const [tempBarcode, setTempBarcode] = useState("");
    const [errors, setErrors] = useState("");
    const [isKeyboardEnabled, setKeyboardEnabled] = useState(false);

    const toggleKeyboard = async () => {
        setKeyboardEnabled((prev) => !prev);
        refocus();
        toast({
            title: "Keyboard",
            description: isKeyboardEnabled
                ? "Keyboard disabled"
                : "Keyboard enabled",
            duration: 1500,
        });
    };

    const handleBarcodeChange = (e) => {
        setTempBarcode(e.target.value);
    };

    const handleBarcodeSubmit = async () => {
        if (tempBarcode.trim() && tempBarcode.length === 8) {
            try {
                await onBarcodeSubmit(tempBarcode); // Pass tempBarcode here
                setTempBarcode(""); // Clear input after successful submission
                setErrors(""); // Clear any previous errors
            } catch (error) {
                setErrors("Failed to process the barcode. Try again.");
            } finally {
                refocus();
            }
        } else {
            setErrors("Barcode cannot be empty.");
        }
    };

    const handleBarcodeKeyPress = async (e) => {
        if (e.key === "Enter" && tempBarcode.length === 8) {
            handleBarcodeSubmit(); // Reuse the same logic
        }
    };

    return (
        <div className="flex flex-col md:flex-row justify-between gap-4">
            <Button
                className="bg-green-400 text-primary gap-1"
                onClick={refocus}
            >
                Refocus <ScanSearch />
            </Button>
            <Button
                type="button"
                onClick={toggleKeyboard}
                className="flex items-center px-3 text-gray-500 hover:text-gray-700"
            >
                {isKeyboardEnabled ? (
                    <Keyboard color="#ffffff" size={20} />
                ) : (
                    <ScanBarcode color="#ffffff" size={20} />
                )}
            </Button>
            <div className="w-full">
                <TextInput
                    id="barcode"
                    type="text"
                    inputMode={isKeyboardEnabled ? "numeric" : "none"}
                    className="block w-full"
                    value={tempBarcode}
                    onChange={handleBarcodeChange}
                    onKeyDown={handleBarcodeKeyPress} // Trigger on Enter key press
                    placeholder="Input the barcode or use scanner..."
                    ref={barcodeInputRef}
                    disabled={loading}
                    autoComplete="off"
                />
                <InputError className="mt-2" message={errors} />
            </div>
            {/* Clear Button */}
            <div className="flex items-center">
                <button
                    className="p-2 bg-primary rounded-lg text-md border text-white"
                    onClick={() => setTempBarcode("")}
                    disabled={loading}
                >
                    <Delete color="#ff0000" />
                </button>
            </div>
            <Button
                className="gap-1"
                type="submit"
                onClick={handleBarcodeSubmit}
                disabled={loading}
            >
                Search
                <ScanSearch />
            </Button>
        </div>
    );
}
