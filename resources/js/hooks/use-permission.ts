import { usePage } from "@inertiajs/react";

export default function usePermission() {
    const { auth } = usePage().props as any;
    const permissions: string[] = auth?.can ?? [];

    const can = (permission: string) => permissions.includes(permission);
    const canAny = (perms: string[]) => perms.some((p) => permissions.includes(p));

    return { can, canAny, permissions };
}
