import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "@/Components/ui/navigation-menu";
import menuData from "../../Data/Json/Menu.json";
import ListItem from "./NavItem";

type NavbarProps = {
    role: string;
    orientation?: "vertical" | "horizontal";
};

export default function Navbar({
    role,
    orientation = "horizontal",
}: NavbarProps) {
    const menu = menuData[role] || [];

    return (
        <NavigationMenu orientation={orientation}>
            <NavigationMenuList>
                {menu.map((menuCategory, categoryIndex) => (
                    <NavigationMenuItem key={categoryIndex}>
                        <NavigationMenuTrigger>
                            {menuCategory.name}
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <ul className="grid gap-3 p-4 max-w-[500px] ">
                                {menuCategory.items.map((item, itemIndex) => (
                                    <ListItem
                                        key={itemIndex}
                                        title={item.name}
                                        href={route(item.route)}
                                        description={item.description}
                                    >
                                        {item.icon ? (
                                            <div className="flex h-10 w-10 flex-col justify-end rounded-lg p-2 no-underline outline">
                                                <img
                                                    src={item.icon}
                                                    className="h-8 w-8"
                                                />
                                            </div>
                                        ) : null}
                                    </ListItem>
                                ))}
                            </ul>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                ))}
            </NavigationMenuList>
        </NavigationMenu>
    );
}
