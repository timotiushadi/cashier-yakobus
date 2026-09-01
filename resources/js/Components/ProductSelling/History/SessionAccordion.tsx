import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/Components/ui/accordion";
import { useState } from "react";
import SessionHistoryCard from "./SessionHistoryCard";

export default function SessionAccordion({ session, user_id }) {
    const [fetchedSessions, setFetchedSessions] = useState({}); // Track fetched data for sessions

    const handleFetchData = async (sessionId, user_id) => {
        // Check if data for this session is already fetched
        if (fetchedSessions[sessionId]) return;

        try {
            const response = await fetch(
                route("api.front.history.user", {
                    session_id: sessionId,
                    user_id: user_id,
                }),
            );
            const data = await response.json();

            console.log("Response Json: ", data);

            // Update fetchedSessions with the fetched data
            setFetchedSessions((prev) => ({
                ...prev,
                [sessionId]: data.transactions,
            }));
        } catch (error) {
            console.error("Error fetching session data:", error);
        }
    };

    return (
        <Accordion
            type="single"
            collapsible
            className="w-full max-h-[500px] overflow-y-auto"
        >
            {session.map((sessionItem) => {
                const transactions = fetchedSessions[sessionItem.id];

                // Computed once per item, then reused below for both the
                // empty-state check and the rendered rows - previously this
                // same reduce ran twice (issue #38), and the empty-state
                // check relied on the reduce's own truthiness, which is
                // always a truthy object so "No payments found" could never
                // actually render.
                const paymentSummary = transactions
                    ? transactions.reduce(
                          (summary, transaction) => {
                              const paymentMethod =
                                  transaction.selling_payment
                                      ?.payment_method ?? "N/A";
                              const amount =
                                  parseFloat(
                                      transaction.selling_payment?.amount ||
                                          "0",
                                  ) || 0;

                              summary[paymentMethod] =
                                  (summary[paymentMethod] || 0) + amount;

                              return summary;
                          },
                          {} as { [key: string]: number },
                      )
                    : {};

                return (
                    <AccordionItem value={sessionItem.id} key={sessionItem.id}>
                        <AccordionTrigger
                            onFocus={() => handleFetchData(sessionItem.id, user_id)} // Only fetch when opening
                        >
                            {sessionItem.name}
                        </AccordionTrigger>
                        <AccordionContent className="p-4 space-y-6">
                            {transactions ? (
                                <div>
                                    {/* Total Sales Summary */}
                                    <div className="bg-slate-700 text-white p-4 rounded-lg mb-4">
                                        <h4 className="text-lg font-bold mb-2">
                                            Sales Summary
                                        </h4>
                                        <p>
                                            <strong>Total Amount:</strong>{" "}
                                            {formatRupiah(
                                                transactions.reduce(
                                                    (total, transaction) =>
                                                        total +
                                                        parseFloat(
                                                            transaction
                                                                .selling_payment
                                                                ?.amount ||
                                                                "0",
                                                        ),
                                                    0,
                                                ),
                                            )}
                                        </p>
                                    </div>

                                    {/* Total Amount by Payment Method */}
                                    <div className="bg-slate-700 w-full text-white p-4 rounded-lg mb-4">
                                        <h4 className="text-lg font-bold mb-2">
                                            Total Amount by Payment Method
                                        </h4>
                                        {Object.keys(paymentSummary).length >
                                        0 ? (
                                            Object.entries(
                                                paymentSummary,
                                            ).map(([method, totalAmount]) => (
                                                <p key={method}>
                                                    <strong>
                                                        {method}:
                                                    </strong>{" "}
                                                    {formatRupiah(
                                                        totalAmount,
                                                    )}
                                                </p>
                                            ))
                                        ) : (
                                            <p>No payments found</p>
                                        )}
                                    </div>

                                    {/* Transaction Details */}
                                    <div className="flex flex-row gap-2 overflow-x-auto">
                                        {transactions.map((historyItem) => (
                                            <SessionHistoryCard
                                                key={historyItem.id}
                                                data={historyItem}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p>Loading...</p>
                            )}
                        </AccordionContent>
                    </AccordionItem>
                );
            })}
        </Accordion>
    );
}

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    }).format(value);
}
