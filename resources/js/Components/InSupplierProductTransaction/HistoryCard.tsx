import { toast } from "@/hooks/use-toast";
import axios from "axios";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";

export default function HistoryCard({ key, item, refresh }) {
    const handleRevert = async (e) => {
        e.preventDefault(); // Prevent default behavior initially

        // Confirm dialog
        const userConfirmed = confirm(
            "Are you sure you want to revert this transaction?",
        );
        if (!userConfirmed) return; // Exit function if user cancels

        try {
            // Make the request
            const response = await axios.post(
                route("backsite.transaction.in.revert", item.id),
            );

            // Handle success response
            if (response.status === 200) {
                refresh();
                return toast({
                    title: "Success",
                    description: response.data.message,
                    duration: 1500,
                });
            }

            // Handle error response from server
            if (response.status === 500) {
                return toast({
                    title: "Error",
                    description: response.data.message,
                    variant: "destructive",
                    duration: 1500,
                });
            }
        } catch (error) {
            // Handle exceptions (network issues, etc.)
            console.log(error);
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
                duration: 1500,
            });
        }
    };

    return (
        <div className="rounded-md w-52 border p-4" key={key}>
            <div className="flex flex-col space-y-2">
                {/* Header */}
                <div className="font-semibold space-y-2">
                    <div className="flex justify-between gap-2">
                        <div className="rounded-lg border p-2 text-lg">
                            {item.id}
                        </div>
                        <div className=" rounded-lg border p-2 text-wrap text-sm">
                            Updated: {""}
                            {new Date(item.updated_at).toLocaleTimeString(
                                "id-ID",
                            )}
                            <br />
                            Created:{" "}
                            {new Date(item.created_at).toLocaleTimeString(
                                "id-ID",
                            )}
                        </div>
                    </div>
                    <div className="rounded-md text-white p-2 w-full bg-primary">
                        {item.supplier?.name}
                    </div>
                </div>
                <Separator className="h-1 rounded-lg" />
                {/* Content */}
                <div className="flex flex-row justify-between">
                    <div className=" rounded-lg border p-2">
                        {item.product.name}
                    </div>
                    <div className=" rounded-lg border p-2">
                        {item.supply_quantity}
                    </div>
                </div>
                {/* <Separator className="h-1 rounded-lg" /> */}
                {/* Footer */}
                <div className="flex flex-row justify-between">
                    <Button>Print</Button>
                    <Button variant="destructive" onClick={handleRevert}>
                        Revert
                    </Button>
                </div>
            </div>
        </div>
    );
}
