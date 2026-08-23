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

export default function BarcodeAlertDialog({}) {
    const [month, setMonth] = useState("");
    const [week, setWeek] = useState("");
    const [forNextPeriod, setForNextPeriod] = useState(false);

    const handlePrint = async () => {
        try {
            const response = await axios.get(
                route("backsite.supplier.print.product.all"),
                {
                    params: {
                        month,
                        week,
                        for_next_period: forNextPeriod,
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
                <Button>Print All Barcode</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        This will print all products, either selling or not.
                        <p className="text-red-400 mt-2">
                            Please input the month and week sets for the barcode
                        </p>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div>
                    <form>
                        <div className="flex flex-row justify-between gap-4">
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
                            <div>
                                <InputLabel
                                    htmlFor="week"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Week
                                </InputLabel>
                                <Input
                                    type="text"
                                    inputMode="numeric"
                                    id="week"
                                    name="week"
                                    min="2024"
                                    value={week}
                                    onChange={(e) => setWeek(e.target.value)}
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

// <div>
//     <a href={route("backsite.supplier.print.product.all")}>
//         <Button>Print all Product</Button>
//     </a>
// </div>
