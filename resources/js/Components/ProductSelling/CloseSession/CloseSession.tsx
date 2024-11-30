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
import { CircleX } from "lucide-react";
import { useState } from "react";
import CloseSessionCard from "./CloseSessionCard";
import SummaryCard from "./SummaryCard";
import TotalEachPaymentCard from "./TotalEachPaymentCard";

export default function CloseSession({ session_id, user_id }) {
    const [fetchedSessions, setFetchedSessions] = useState({});
    const [loading, setLoading] = useState(false);
    const sessionData = fetchedSessions[session_id] || [];

    const handleFetchData = async (sessionId, user_id) => {
        // Check if data for this session is already fetched
        // if (fetchedSessions[sessionId]) return;

        setLoading(true);
        try {
            const response = await fetch(
                route("api.front.history.user", {
                    session_id: sessionId,
                    user_id: user_id,
                }),
            );
            console.log(response);
            const data = await response.json();

            // Update fetchedSessions with the fetched data
            setFetchedSessions((prev) => ({
                ...prev,
                [sessionId]: data,
            }));
        } catch (error) {
            console.error("Error fetching session data:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger
                onClick={() => handleFetchData(session_id, user_id)}
                className="w-full flex justify-center rounded-lg py-2 px-2 bg-red-600 text-white font-semibold gap-2 text-nowrap"
            >
                Close Session
                <CircleX />
            </AlertDialogTrigger>
            <AlertDialogContent className=" max-h-[80%] overflow-y-auto p-4">
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        close the session. Below is the summary of this session.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="border rounded-lg overflow-y-auto max-w-[500px] p-4">
                    {loading ? (
                        <p>Loading session details...</p>
                    ) : sessionData.length > 0 ? (
                        (console.log("sessionData:", sessionData),
                        (
                            <div className="space-y-4">
                                {/* Session Summary */}
                                <div className="flex flex-col gap-2">
                                    {/* Summary */}
                                    <SummaryCard data={sessionData} />
                                    {/* Total Each Payment Method */}
                                    <TotalEachPaymentCard
                                        transactions={sessionData}
                                    />
                                </div>

                                {/* Transaction Details */}
                                <div>
                                    <div className="flex flex-row gap-2 overflow-x-auto">
                                        {sessionData.map((transaction) => (
                                            <CloseSessionCard
                                                key={transaction.id}
                                                transaction={transaction}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>No data available for this session.</p>
                    )}
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction className="bg-red-600">
                        <a href={route("frontsite.start.index")}>
                            Close Session
                        </a>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
            <div></div>
        </AlertDialog>
    );
}
