import { Link } from "@inertiajs/react";

export default function Pagination({ links }) {
    return (
        <div className="flex mt-8 space-x-2">
            {links.map((link, index) => (
                <Link
                    key={index}
                    href={link.url}
                    className={
                        link.active
                            ? "bg-indigo-600 text-white px-4 py-2 border border-indigo-600 rounded-lg"
                            : "hover:bg-indigo-600 hover:text-white px-4 py-2 border rounded-lg"
                    }
                    dangerouslySetInnerHTML={{ __html: link.label }}
                />
            ))}
        </div>
    );
}
