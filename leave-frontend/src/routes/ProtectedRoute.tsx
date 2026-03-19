import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function ProtectedRoute({ children }: PropsWithChildren) {
    const token = useAuthStore((state) => state.token);
    return token ? children : <Navigate replace to="/" />;
}
