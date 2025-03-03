import { NavigationMenuLink } from "@/Components/ui/navigation-menu"; // Adjust the import path to your project structure
import { cn } from "@/lib/utils"; // Utility function if needed, otherwise replace with your utility function
import * as React from "react";

interface ListItemProps extends React.ComponentPropsWithoutRef<"a"> {
    title: string;
    className?: string;
    description: string;
}

const ListItem = React.forwardRef<React.ElementRef<"a">, ListItemProps>(
    ({ className, title, description, children, ...props }, ref) => {
        return (
            <li>
                <NavigationMenuLink asChild>
                    <a
                        ref={ref}
                        className={cn(
                            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
                            className,
                        )}
                        {...props}
                    >
                        <div className="flex justify-between items-center">
                            <div className="pr-6">
                                <p className="text-sm font-medium leading-none">
                                    {title}
                                </p>
                                <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                    {description}
                                </p>
                            </div>
                            <div className="bg-gray-200">{children}</div>
                        </div>
                    </a>
                </NavigationMenuLink>
            </li>
        );
    },
);

ListItem.displayName = "ListItem";

export default ListItem;
