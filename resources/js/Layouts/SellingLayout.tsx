import ApplicationLogo from "@/Components/ApplicationLogo";
import { Button } from "@/Components/ui/button";
import { Separator } from "@/Components/ui/separator";
import { Toaster } from "@/Components/ui/toaster";
import { Link } from "@inertiajs/react";
import PropTypes from "prop-types";

SellingLayout.propTypes = {
    session: PropTypes.string,
    isFocused: PropTypes.bool,
};

export default function SellingLayout({ user, session, children }) {
    return (
        <div className="min-h-screen w-full bg-gray-100">
            {/* Nav */}
            <nav className="p-4 mb-4 bg-white border-b border-gray-100">
                <div className="flex justify-between h-8">
                    <div className="">
                        <Link href={route("dashboard")}>
                            <ApplicationLogo className="block h-9 w-auto fill-current text-gray-800" />
                        </Link>
                    </div>
                    <div className="flex space-x-4 items-center">
                        {session && (
                            <>
                                <div className="">
                                    <span className="mr-4">{session.name}</span>
                                    <Button variant="destructive">
                                        End Sesi
                                    </Button>
                                </div>
                                <Separator orientation="vertical" />
                            </>
                        )}
                        <div>{user.name}</div>
                    </div>
                </div>
            </nav>

            <main>{children}</main>
            <Toaster />
        </div>
    );
}
