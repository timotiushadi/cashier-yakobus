import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/Components/ui/tooltip";
import { BadgeInfo } from "lucide-react";

export default function TooltipSidebar({ content }) {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <BadgeInfo />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{content}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
