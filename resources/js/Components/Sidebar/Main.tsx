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
import { useForm } from "@inertiajs/react";
import { ChevronUp, User2 } from "lucide-react";
import menuData from "../../Data/Json/Menu.json";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import TooltipSidebar from "./TooltipSidebar";

export default function AppSidebar({ can, user }) {
    const menu = menuData
        .map((menuCategory) => ({
            ...menuCategory,
            items: menuCategory.items.filter((item) =>
                can.includes(item.permission),
            ),
        }))
        .filter((menuCategory) => menuCategory.items.length > 0);
    const { post } = useForm();

    const handleLogOut = () => {
        post(route("logout"));
    };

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
                        <SidebarGroup key={categoryIndex}>
                            <SidebarGroupLabel>
                                {menuCategory.name}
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
                                                        href={route(item.route)}
                                                    >
                                                        <img
                                                            src={item.icon}
                                                            className="h-6 w-6"
                                                        />
                                                        {item.name}
                                                    </a>
                                                </SidebarMenuButton>
                                                <TooltipSidebar
                                                    content={item.description}
                                                />
                                            </SidebarMenuItem>
                                        ),
                                    )}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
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
                                    <a
                                        href={route("profile.edit")}
                                        className="w-full"
                                    >
                                        Account
                                    </a>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <button
                                        onClick={handleLogOut}
                                        className="w-full text-left"
                                    >
                                        Log Out
                                    </button>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
