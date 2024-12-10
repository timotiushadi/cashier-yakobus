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
            {session.map((sessionItem) => (
                <AccordionItem value={sessionItem.id} key={sessionItem.id}>
                    <AccordionTrigger
                        onFocus={() => handleFetchData(sessionItem.id, user_id)} // Only fetch when opening
                    >
                        {sessionItem.name}
                    </AccordionTrigger>
                    <AccordionContent className="p-4 space-y-6">
                        {
                            (console.log(fetchedSessions[sessionItem.id]),
                            fetchedSessions[sessionItem.id] ? (
                                <div>
                                    {/* Total Sales Summary */}
                                    <div className="bg-slate-700 text-white p-4 rounded-lg mb-4">
                                        <h4 className="text-lg font-bold mb-2">
                                            Sales Summary
                                        </h4>
                                        <p>
                                            <strong>Total Transactions:</strong>{" "}
                                            {
                                                fetchedSessions[sessionItem.id]
                                                    .length
                                            }
                                        </p>
                                        <p>
                                            <strong>
                                                Total Quantity Sold:
                                            </strong>{" "}
                                            {fetchedSessions[
                                                sessionItem.id
                                            ].reduce((total, transaction) => {
                                                return (
                                                    total +
                                                    transaction.product_selling_transaction.reduce(
                                                        (qtySum, product) =>
                                                            qtySum +
                                                            parseInt(
                                                                product.quantity,
                                                                10,
                                                            ),
                                                        0,
                                                    )
                                                );
                                            }, 0)}
                                        </p>
                                        <p>
                                            <strong>Total Amount:</strong>{" "}
                                            {formatRupiah(
                                                fetchedSessions[
                                                    sessionItem.id
                                                ].reduce(
                                                    (total, transaction) =>
                                                        total +
                                                        parseFloat(
                                                            transaction
                                                                .selling_payment
                                                                ?.amount || "0",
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
                                        {fetchedSessions[sessionItem.id].reduce(
                                            (paymentSummary, transaction) => {
                                                const paymentMethod =
                                                    transaction.selling_payment
                                                        .payment_method;
                                                const amount =
                                                    parseFloat(
                                                        transaction
                                                            .selling_payment
                                                            ?.amount || "0",
                                                    ) || 0;

                                                if (
                                                    !paymentSummary[
                                                        paymentMethod
                                                    ]
                                                ) {
                                                    paymentSummary[
                                                        paymentMethod
                                                    ] = 0;
                                                }

                                                paymentSummary[paymentMethod] +=
                                                    amount;

                                                return paymentSummary;
                                            },
                                            {} as { [key: string]: number },
                                        ) ? (
                                            Object.entries(
                                                fetchedSessions[
                                                    sessionItem.id
                                                ].reduce(
                                                    (
                                                        paymentSummary,
                                                        transaction,
                                                    ) => {
                                                        const paymentMethod =
                                                            transaction
                                                                .selling_payment
                                                                .payment_method;
                                                        const amount =
                                                            parseFloat(
                                                                transaction
                                                                    .selling_payment
                                                                    ?.amount ||
                                                                    "0",
                                                            ) || 0;

                                                        if (
                                                            !paymentSummary[
                                                                paymentMethod
                                                            ]
                                                        ) {
                                                            paymentSummary[
                                                                paymentMethod
                                                            ] = 0;
                                                        }

                                                        paymentSummary[
                                                            paymentMethod
                                                        ] += amount;

                                                        return paymentSummary;
                                                    },
                                                    {} as {
                                                        [key: string]: number;
                                                    },
                                                ),
                                            ).map(([method, totalAmount]) => (
                                                <p key={method}>
                                                    <strong>{method}:</strong>{" "}
                                                    {formatRupiah(totalAmount)}
                                                </p>
                                            ))
                                        ) : (
                                            <p>No payments found</p>
                                        )}
                                    </div>

                                    {/* Transaction Details */}
                                    <div className="flex flex-row gap-2 overflow-x-auto">
                                        {fetchedSessions[sessionItem.id].map(
                                            (historyItem) => (
                                                <SessionHistoryCard
                                                    key={historyItem.id}
                                                    data={historyItem}
                                                />
                                            ),
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <p>Loading...</p>
                            ))
                        }
                    </AccordionContent>
                </AccordionItem>
            ))}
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
