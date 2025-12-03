// components/CashInputModal.tsx

import TemplateMoneyButtons from "@/Components/ProductSelling/TemplateAmount/TemplateMoneyButtons";
import TextInput from "@/Components/TextInput";
import { Button } from "@/Components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/Components/ui/dialog";
import { useState } from "react";

export default function TemplateMoneyModal({
    open,
    onClose,
    onSubmit,
    initialValue,
}) {
    const [value, setValue] = useState(initialValue || 0);

    const handleMoneyButton = (amount) => {
        setValue(amount);
    };

    const handleConfirm = () => {
        onSubmit(value);
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Input Uang Tunai</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                    <div className="font-semibold">Nominal:</div>
                    <TextInput
                        className="w-full border-2 text-xl"
                        mask={{
                            alias: "numeric",
                            groupSeparator: ",",
                            prefix: "Rp ",
                        }}
                        value={value}
                        onChange={(e) =>
                            setValue(
                                parseFloat(
                                    e.target.value.replace(/Rp\s?|,/g, ""),
                                ) || 0,
                            )
                        }
                    />

                    <TemplateMoneyButtons
                        setAmountReceived={handleMoneyButton}
                    />
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button onClick={handleConfirm}>Konfirmasi</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
