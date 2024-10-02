import * as React from "react";
import { NavigationMenuLink } from "@/Components/ui/navigation-menu"; // Adjust the import path to your project structure
import { cn } from "@/lib/utils"; // Utility function if needed, otherwise replace with your utility function

interface ListItemProps extends React.ComponentPropsWithoutRef<"a"> {
    title: string;
    className?: string;
}

const ListItem = React.forwardRef<React.ElementRef<"a">, ListItemProps>(
    ({ className, title, children, ...props }, ref) => {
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
                        <div className="text-sm font-medium leading-none">
                            {title}
                        </div>
                        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                            {children}
                        </p>
                    </a>
                </NavigationMenuLink>
            </li>
        );
    },
);

ListItem.displayName = "ListItem";

export default ListItem;
