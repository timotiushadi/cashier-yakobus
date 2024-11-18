import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTrigger,
} from "@/Components/ui/drawer";
import { History } from "lucide-react";
import PropTypes from "prop-types";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import SessionAccordion from "./History/SessionAccordion";

HistoryDrawer.propTypes = {
    id: PropTypes.number,
};

export default function HistoryDrawer({ session, user_id }) {
    return (
        <div className="rounded-lg bg-white border p-4 w-[20%]">
            <div className="flex h-full justify-center items-center p-4">
                <Drawer>
                    <DrawerTrigger>
                        <Button>
                            History
                            <History />
                        </Button>
                    </DrawerTrigger>
                    <DrawerContent>
                        <DrawerHeader>
                            <p className="text-2xl font-bold text-center">
                                History
                            </p>
                        </DrawerHeader>
                        <DrawerDescription>
                            <p className="text-center mb-4">
                                Summary of you transaction created today
                            </p>
                        </DrawerDescription>
                        <Separator />
                        <SessionAccordion session={session} />
                        <DrawerFooter>
                            <Button>Submit</Button>
                            <DrawerClose>
                                <Button variant="outline" className="w-full">
                                    Close
                                </Button>
                            </DrawerClose>
                        </DrawerFooter>
                    </DrawerContent>
                </Drawer>
            </div>
        </div>
    );
}
