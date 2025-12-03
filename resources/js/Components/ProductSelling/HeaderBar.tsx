// ProductSelling/components/HeaderBar.tsx

import CloseSession from "./CloseSession/CloseSession";
import HistoryDrawer from "./HistoryDrawer";

export default function HeaderBar({ session, session_id, user }) {
    return (
        <div className="p-4 flex justify-between gap-4">
            <div className="bg-primary py-2 rounded-md h-full w-full text-center text-white font-semibold">
                {session_id.name}
            </div>

            <HistoryDrawer session={session} user_id={user.id} />
            <CloseSession session_id={session_id.id} user_id={user.id} />
        </div>
    );
}
