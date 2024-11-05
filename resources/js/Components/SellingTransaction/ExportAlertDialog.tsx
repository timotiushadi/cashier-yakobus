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
import { Button } from "@/Components/ui/button";
import { toast } from "@/hooks/use-toast";
import axios from "axios";
import { useState } from "react";
import InputLabel from "../InputLabel";
import { Input } from "../ui/input";

export default function ExportAlertDialog() {
    const [month, setMonth] = useState("");
    const [year, setYear] = useState("");

    const handleExport = async () => {
        try {
            const response = await axios.get(
                route("backsite.transaction.selling.export"),
                {
                    params: {
                        month,
                        year,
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
            <AlertDialogTrigger asChild>
                <Button variant="outline">Export</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Input Export Date</AlertDialogTitle>
                    <AlertDialogDescription>
                        <p className="mb-4">
                            Input the month and year you want to export.
                            <br />
                            <span className="text-red-500">
                                {" "}
                                Only type number!
                            </span>
                        </p>
                        <form>
                            <div className="flex flex-row justify-between">
                                <div>
                                    <InputLabel
                                        htmlFor="month"
                                        className="text-sm text-center font-medium text-gray-700"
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
                                        onChange={(e) =>
                                            setMonth(e.target.value)
                                        }
                                        className="mt-1 w-full rounded-md  shadow-sm sm:text-sm"
                                        required
                                    />
                                </div>
                                <div>
                                    <InputLabel
                                        htmlFor="year"
                                        className="text-sm text-center font-medium text-gray-700"
                                    >
                                        Year
                                    </InputLabel>
                                    <Input
                                        type="text"
                                        inputMode="numeric"
                                        id="year"
                                        name="year"
                                        min="2024"
                                        value={year}
                                        onChange={(e) =>
                                            setYear(e.target.value)
                                        }
                                        className="mt-1 w-full rounded-md  shadow-sm sm:text-sm"
                                        required
                                    />
                                </div>
                            </div>
                        </form>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleExport}>
                        Continue
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
