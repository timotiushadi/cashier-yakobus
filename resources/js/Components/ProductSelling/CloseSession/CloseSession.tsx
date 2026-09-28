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

export default function CloseSession({
    session_id,
    user_id,
    triggerClassName,
}: {
    session_id: any;
    user_id: any;
    triggerClassName?: string;
}) {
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
            const data = await response.json();

            console.warn(data.time);
            // Update fetchedSessions with the fetched data
            setFetchedSessions((prev) => ({
                ...prev,
                [sessionId]: data.transactions,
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
                className={
                    triggerClassName ||
                    "inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 hover:text-rose-800 text-xs font-semibold shadow-2xs transition-colors cursor-pointer text-nowrap"
                }
            >
                <CircleX className="h-4 w-4 text-rose-500 shrink-0" />
                <span>Kembali ke Pilih Sesi</span>
            </AlertDialogTrigger>
            <AlertDialogContent className=" max-h-[80%] overflow-y-auto p-4">
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        This will take you back to session selection. It does
                        not close or end this session — you can return to it
                        later. Below is the summary of this session.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="border rounded-lg overflow-y-auto max-w-[500px] p-4">
                    {loading ? (
                        <p>Loading session details...</p>
                    ) : sessionData.length > 0 ? (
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
                    ) : (
                        <p>No data available for this session.</p>
                    )}
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction className="bg-red-600">
                        <a href={route("frontsite.start.index")}>
                            Kembali ke Pilih Sesi
                        </a>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
