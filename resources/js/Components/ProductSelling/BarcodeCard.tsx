import InputError from "@/Components/InputError";
import TextInput from "@/Components/TextInput";
import { toast } from "@/hooks/use-toast";
import {
    Delete,
    Keyboard,
    ScanBarcode,
    ScanSearch,
    Search,
} from "lucide-react";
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
    const [isScanning, setIsScanning] = useState(false);

    const toggleKeyboard = () => {
        setKeyboardEnabled((prev) => !prev);
        refocus();
        toast({
            title: "Keyboard Mode",
            description: !isKeyboardEnabled
                ? "Keyboard enabled"
                : "Keyboard disabled",
            duration: 1500,
        });
    };

    // 🔥 SUBMIT BARCODE — single clean function
    const submitBarcode = async () => {
        const code = tempBarcode.trim();

        if (!code || code.length !== 8) {
            setErrors("Barcode harus berisi 8 angka.");
            return;
        }

        if (isScanning) return; // ⛔ cegah double submit
        setIsScanning(true);

        try {
            await onBarcodeSubmit(code);
            setTempBarcode("");
            setErrors("");
        } catch (error) {
            setErrors("Gagal memproses barcode. Coba lagi.");
        } finally {
            setIsScanning(false);
            refocus();
        }
    };

    // 🔥 ENTER untuk submit (scanner gun juga akan masuk sini)
    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            submitBarcode();
        }
    };

    return (
        <div className="flex flex-row justify-between gap-4">
            {/* Refocus button */}
            <Button
                className="bg-green-400 text-primary gap-1"
                onClick={refocus}
            >
                Refocus <ScanSearch />
            </Button>

            {/* Toggle keyboard/manual input */}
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

            {/* Input barcode */}
            <div className="w-full relative">
                <TextInput
                    id="barcode"
                    type="text"
                    inputMode={isKeyboardEnabled ? "numeric" : "none"}
                    className="block w-full pr-10"
                    value={tempBarcode}
                    onChange={(e) => setTempBarcode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Scan barcode atau input manual..."
                    ref={barcodeInputRef}
                    disabled={loading}
                    autoComplete="off"
                />

                {/* Clear button */}
                <button
                    className="absolute inset-y-0 right-0 flex items-center p-2 rounded-r-lg text-md"
                    onClick={() => setTempBarcode("")}
                    disabled={loading}
                >
                    <Delete color="black" />
                </button>

                <InputError className="mt-2" message={errors} />
            </div>

            {/* Manual Search button */}
            <Button
                className="bg-green-400 text-primary gap-1 flex-shrink-0"
                onClick={submitBarcode}
                disabled={loading || !tempBarcode.trim()}
                type="button"
            >
                Search <Search />
            </Button>
        </div>
    );
}
