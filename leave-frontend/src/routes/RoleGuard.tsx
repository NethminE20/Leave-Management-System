import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import type { UserRole } from "../types";

export default function RoleGuard({
    children,
    role,
}: PropsWithChildren<{ role: UserRole }>) {
    const user = useAuthStore((state) => state.user);

    if (!user || user.role !== role) {
        return <Navigate replace to="/dashboard" />;
    }

    return children;
}
