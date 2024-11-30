import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTrigger,
} from "@/Components/ui/drawer";
import { DialogTitle } from "@radix-ui/react-dialog";
import { History } from "lucide-react";
import PropTypes from "prop-types";
import { Separator } from "../ui/separator";
import SessionAccordion from "./History/SessionAccordion";

HistoryDrawer.propTypes = {
    id: PropTypes.number,
};

export default function HistoryDrawer({ session, user_id }) {
    return (
        <Drawer>
            <DrawerTrigger className="w-full flex justify-center rounded-lg py-2 px-2 bg-primary text-white font-semibold gap-2">
                History
                <History />
            </DrawerTrigger>
            <DrawerContent className="px-8">
                <DrawerHeader>
                    <DialogTitle className="font-bold text-2xl ">
                        History
                    </DialogTitle>
                    <DrawerDescription>
                        Summary of you transaction created today
                    </DrawerDescription>
                </DrawerHeader>
                <Separator />
                <SessionAccordion session={session} user_id={user_id} />
                <DrawerFooter>
                    <DrawerClose>
                        <div className="p-4 text-white bg-primary rounded-lg">
                            Close
                        </div>
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
