import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/Components/ui/alert-dialog";
import { Button } from "@/Components/ui/button";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { useState } from "react";
import { ToastAction } from "../ui/toast";

export default function ButtonWithAlert({ formData, resetForm, disabled = false }) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handle form submission and server call
    const handleSubmit = async () => {
        setIsSubmitting(true);

        try {
            console.log("Data to send:", formData);
            const response = await axios.post(
                route("frontsite.selling.product.store"),
                {
                    data: formData,
                },
            );
            console.log(response);

            if (response.status === 200) {
                // console.log(response);
                toast({
                    title: "Success",
                    description: "Transaction completed successfully.",
                    duration: 5000,
                    action: (
                        <ToastAction altText="Print">
                            <a
                                href={route(
                                    "backsite.transaction.selling.product.print",
                                    response.data.id,
                                )}
                                target="_blank"
                            >
                                Print
                            </a>
                        </ToastAction>
                    ),
                });

                resetForm(); // Reset the form after successful submission
            } else {
                throw new Error("Server responded with an error.");
            }
        } catch (error) {
            console.log(error);
            if (error.response && error.response.status === 422) {
                // Validation errors
                const validationErrors = error.response.data.errors;
                console.log("Validation errors:", validationErrors);

                // Display errors using toast or other UI
                Object.keys(validationErrors).forEach((key) => {
                    toast({
                        title: "Validation Error",
                        description: validationErrors[key].join(" "), // Join messages if multiple for the same field
                        variant: "destructive",
                        duration: 5000,
                    });
                });
            } else {
                // Other errors
                console.error("Error:", error);
                toast({
                    title: "Error",
                    description: "Failed to complete the transaction.",
                    variant: "destructive",
                    duration: 800,
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    type="button"
                    className="w-full text-lg p-6"
                    disabled={isSubmitting || disabled}
                >
                    {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Submission</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to submit this transaction? This
                        action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleSubmit}>
                    Confirm
                </AlertDialogAction>
            </AlertDialogContent>
        </AlertDialog>
    );
}
