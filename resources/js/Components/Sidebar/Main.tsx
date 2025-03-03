import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/Components/ui/sidebar";
import { ChevronUp, User2 } from "lucide-react";
import menuData from "../../Data/Json/Menu.json";
import { Collapsible, CollapsibleTrigger } from "../ui/collapsible";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import TooltipSidebar from "./TooltipSidebar";

type AppSidebarProps = {
    role: string;
};

export default function AppSidebar({ role, user }) {
    const menu = menuData[role] || [];

    return (
        <Sidebar>
            <SidebarHeader>
                <span className="text-lg font-semibold mt-2 ml-4">
                    Cafe Yakobus
                </span>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    {menu.map((menuCategory, categoryIndex) => (
                        <Collapsible className="group/collapsible">
                            <SidebarGroup key={categoryIndex}>
                                <SidebarGroupLabel>
                                    <CollapsibleTrigger>
                                        {menuCategory.name}
                                    </CollapsibleTrigger>
                                </SidebarGroupLabel>
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {menuCategory.items.map(
                                            (item, itemIndex) => (
                                                <SidebarMenuItem
                                                    key={itemIndex}
                                                    className="flex flex-row justify-between gap-4"
                                                >
                                                    <SidebarMenuButton asChild>
                                                        <a
                                                            className="w-full flex flex-row gap-4"
                                                            href={route(
                                                                item.route,
                                                            )}
                                                        >
                                                            <img
                                                                src={item.icon}
                                                                className="h-6 w-6"
                                                            />
                                                            {item.name}
                                                        </a>
                                                    </SidebarMenuButton>
                                                    <TooltipSidebar
                                                        content={
                                                            item.description
                                                        }
                                                    />
                                                </SidebarMenuItem>
                                            ),
                                        )}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </SidebarGroup>
                        </Collapsible>
                    ))}
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton>
                                    <User2 /> {user.name}
                                    <ChevronUp className="ml-auto" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                side="top"
                                className="w-[--radix-popper-anchor-width]"
                            >
                                <DropdownMenuItem>
                                    <a href={route("profile.edit")}>Account</a>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <form
                                        action={route("logout")}
                                        method="post"
                                    >
                                        <button type="submit">Log Out</button>
                                    </form>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
