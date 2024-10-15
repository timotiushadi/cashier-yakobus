import EditPermission from "@/Components/Role/permission";
import EditTitle from "@/Components/Role/title";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";

export default function ProductEdit({ auth, roles, permissions }) {
    return (
        <Authenticated
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Edit Role: {roles.title}
                </h2>
            }
        >
            <Head title="Edit Role" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">
                    <EditTitle roles={roles} />
                    <EditPermission
                        roles={roles}
                        all_permissions={permissions}
                    />
                </div>
            </div>
        </Authenticated>
    );
}
