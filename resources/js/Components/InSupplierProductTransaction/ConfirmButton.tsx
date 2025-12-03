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

export default function ButtonWithAlert({ formData, resetForm, refresh }) {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handle form submission and server call
    const handleSubmit = async () => {
        setIsSubmitting(true);

        try {
            // console.log("Data to send:", formData);
            const response = await axios.post(
                route("frontsite.in.product.update"),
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
                    // action: (
                    //     <ToastAction altText="Print">
                    //         <a
                    //             href={route(
                    //                 "backsite.transaction.selling.product.print",
                    //                 response.data.id,
                    //             )}
                    //             target="_blank"
                    //         >
                    //             Print
                    //         </a>
                    //     </ToastAction>
                    // ),
                });

                resetForm(); // Reset the form after successful submission
                refresh();
            } else {
                throw new Error("Server responded with an error.");
            }
        } catch (error) {
            // console.log(error);
            toast({
                title: "Error",
                description: "Failed to complete the transaction.",
                variant: "destructive",
                duration: 800,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    type="button"
                    className="w-full h-full text-2xl"
                    disabled={isSubmitting}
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
