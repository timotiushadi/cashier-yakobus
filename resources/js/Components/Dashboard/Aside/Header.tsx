import { Calendar } from "@/Components/ui/calendar";
import { useState } from "react";

export default function AsideHeader() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    // console.log(date);

    return (
        <>
            <div className="bg-slate-200 rounded-md w-full shadow-md p-2">
                <div className="bg-white flex flex-col justify-center items-center gap-1 rounded-md py-2">
                    <div className="font-semibold text-center">
                        {date?.toLocaleDateString("id-ID", {
                            dateStyle: "full",
                        })}
                    </div>
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                    />
                </div>
            </div>
            <div className="bg-slate-200 rounded-md w-full shadow-md p-2">
                <div className=" bg-white flex flex-row justify-center items-center gap-1 rounded-md py-2">
                    <header className="font-semibold">Today</header>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                        <path d="M20 3v4" />
                        <path d="M22 5h-4" />
                        <path d="M4 17v2" />
                        <path d="M5 18H3" />
                    </svg>
                </div>
            </div>
        </>
    );
}
