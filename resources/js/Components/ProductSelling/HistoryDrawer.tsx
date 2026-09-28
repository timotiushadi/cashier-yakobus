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
    triggerClassName: PropTypes.string,
};

export default function HistoryDrawer({
    session,
    user_id,
    triggerClassName,
}: {
    session: any;
    user_id: any;
    triggerClassName?: string;
}) {
    return (
        <Drawer>
            <DrawerTrigger
                className={
                    triggerClassName ||
                    "inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                }
            >
                <History className="h-4 w-4 text-slate-500 shrink-0" />
                <span>History</span>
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
