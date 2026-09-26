import AppSidebar from "@/Components/Sidebar/Main";
import { SidebarProvider, SidebarTrigger } from "@/Components/ui/sidebar";
import { Toaster } from "@/Components/ui/toaster";
import { useFontSize } from "@/hooks/useFontSize";
import { User } from "@/types";
import { usePage } from "@inertiajs/react";
import { PropsWithChildren, ReactNode, useState } from "react";

export default function Authenticated({
    user,
    header,
    children,
}: PropsWithChildren<{ user: User; header?: ReactNode }>) {
    useFontSize();
    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    const { auth } = usePage().props as any;
    const can: string[] = auth?.can ?? [];

    return (
        // console.log("Current route: ", currentRoute),
        <div className="min-h-screen bg-gray-100">
            <SidebarProvider defaultOpen={false}>
                <AppSidebar can={can} user={user} />

                <main className="w-full">
                    <SidebarTrigger className="ml-4 mt-4 h-6 w-6 text-slate-800 shadow-sm" />
                    {header && (
                        <header className="mx-auto mt-4 px-4 ">
                            <div className="shadow-md bg-slate-200 p-2 rounded-lg">
                                <div className="bg-white p-4 rounded-md">
                                    {header}
                                </div>
                            </div>
                        </header>
                    )}
                    {children}
                </main>
                <Toaster />
            </SidebarProvider>
        </div>
    );
}
