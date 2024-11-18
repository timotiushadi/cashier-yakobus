import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/Components/ui/accordion";

export default function SessionAccordion({ session }) {
    // console.log("Session inside SessionAccordion :", session);

    const handleHistoryBasedSession = () => {
        fetchDataHistory();
    };

    const fetchDataHistory = () => {
        const response = fetch(route("api.selling.history.user"));
    };

    return (
        <Accordion type="single" collapsible className="w-full">
            {session.map((item) => (
                <AccordionItem value={item.id} key={item.id}>
                    <AccordionTrigger>{item.name}</AccordionTrigger>
                    <AccordionContent>
                        <p>{item.description}</p>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}
