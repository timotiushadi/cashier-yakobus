import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/Components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import axios from "axios";
import { useState } from "react";
import InputLabel from "../InputLabel";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";

export default function BarcodeSellingDialog({}) {
    const [month, setMonth] = useState("");
    const [forNextPeriod, setForNextPeriod] = useState(false);
    // Defaults to QRCODE (issue #45) - 'C128' is offered as a linear 1D
    // fallback for older scanners/printers that can't read 2D codes.
    const [format, setFormat] = useState("QRCODE");

    const handlePrint = async () => {
        try {
            const response = await axios.get(
                route("backsite.product.print.barcode.selling"),
                {
                    params: {
                        month,
                        for_next_period: forNextPeriod,
                        format,
                    },
                },
            );

            // Assuming the file download is handled by the backend response
            if (response.status === 200) {
                window.location.href = response.request.responseURL;
            }
        } catch (error) {
            if (error.response && error.response.data) {
                toast({
                    title: "Error",
                    description: error.response.data.message,
                    variant: "destructive",
                    duration: 3000,
                });
            } else {
                toast({
                    title: "Error",
                    description: "An unexpected error occurred.",
                    variant: "destructive",
                    duration: 3000,
                });
            }
        }
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger>
                <Button size="sm">Print Only Selling</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        This will print{" "}
                        <span className="font-bold text-red-500">
                            ONLY PRODUCT THAT IS SELLING.
                        </span>
                        <p className="text-red-400 mt-2">
                            Please input the month and week sets for the barcode
                        </p>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div>
                    <form>
                        <div className="w-full">
                            <div>
                                <InputLabel
                                    htmlFor="month"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Month
                                </InputLabel>
                                <Input
                                    type="text"
                                    inputMode="numeric"
                                    id="month"
                                    name="month"
                                    min="1"
                                    max="12"
                                    value={month}
                                    onChange={(e) => setMonth(e.target.value)}
                                    className="mt-1 w-full rounded-md shadow-sm sm:text-sm"
                                    required
                                />
                            </div>
                        </div>
                    </form>
                    <div className="flex items-center gap-2 mt-4">
                        <Checkbox
                            id="for_next_period"
                            checked={forNextPeriod}
                            onCheckedChange={(checked) =>
                                setForNextPeriod(checked === true)
                            }
                        />
                        <InputLabel
                            htmlFor="for_next_period"
                            className="text-sm font-medium text-gray-700"
                        >
                            Cetak harga periode depan
                        </InputLabel>
                    </div>
                    <div className="mt-4">
                        <InputLabel
                            htmlFor="format"
                            className="text-sm font-medium text-gray-700"
                        >
                            Format Barcode
                        </InputLabel>
                        <Select value={format} onValueChange={setFormat}>
                            <SelectTrigger id="format" className="mt-1 w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="QRCODE">
                                    QR Code
                                </SelectItem>
                                <SelectItem value="C128">Code128</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handlePrint}>
                        Continue
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
