import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "@/Components/ui/navigation-menu";
import menuData from "../../Data/Json/Menu.json";
import ListItem from "./NavItem";

export default function Navbar({ role }) {
    const menu = menuData[role] || [];

    return (
        <NavigationMenu>
            <NavigationMenuList>
                {menu.map((menuCategory, categoryIndex) => (
                    <NavigationMenuItem key={categoryIndex}>
                        <NavigationMenuTrigger>
                            {menuCategory.name}
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <ul className="grid gap-3 p-4 md:w-[400px] lg:w-[500px]">
                                {menuCategory.items.map((item, itemIndex) => (
                                    <ListItem
                                        key={itemIndex}
                                        title={item.name}
                                        href={route(item.route)}
                                    >
                                        {item.description}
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
