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
        </>
    );
}
