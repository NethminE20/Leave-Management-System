import {
    Suspense,
    lazy,
    useEffect,
    type PropsWithChildren,
} from "react";
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import { getProfile } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import ProtectedRoute from "./ProtectedRoute";
import RoleGuard from "./RoleGuard";

/* Lazy Pages */
const DashboardLayout = lazy(() => import("../layouts/DashboardLayout"));
const AdminLeaves = lazy(() => import("../pages/AdminLeaves"));
const ApplyLeave = lazy(() => import("../pages/ApplyLeave"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const Leaves = lazy(() => import("../pages/Leaves"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));

/* Auth Bootstrap */
function AuthBootstrap({ children }: PropsWithChildren) {
    const isHydrating = useAuthStore((state) => state.isHydrating);
    const logout = useAuthStore((state) => state.logout);
    const setHydrating = useAuthStore((state) => state.setHydrating);
    const setUser = useAuthStore((state) => state.setUser);
    const token = useAuthStore((state) => state.token);
    const user = useAuthStore((state) => state.user);

    useEffect(() => {
        let isMounted = true;

        const hydrate = async () => {
            if (!token) {
                setHydrating(false);
                return;
            }

            if (user) {
                setHydrating(false);
                return;
            }

            setHydrating(true);

            try {
                const response = await getProfile();
                if (isMounted) {
                    setUser(response.data.data);
                }
            } catch {
                if (isMounted) {
                    logout();
                }
            } finally {
                if (isMounted) {
                    setHydrating(false);
                }
            }
        };

        hydrate();

        return () => {
            isMounted = false;
        };
    }, [logout, setHydrating, setUser, token, user]);

    if (isHydrating) {
        return (
            <div className="flex min-h-screen items-center justify-center px-6">
                <div className="rounded-[32px] border border-white/70 bg-white/85 px-8 py-10 text-center shadow-[0_24px_80px_-36px_rgba(15,23,42,0.35)] backdrop-blur">
                    <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-slate-900" />
                    <p className="mt-5 font-display text-2xl text-slate-950">
                        Preparing your workspace
                    </p>
                    <p className="mt-2 text-sm text-slate-600">
                        Checking your session and loading your profile.
                    </p>
                </div>
            </div>
        );
    }

    return children;
}

/* Route Loader */
function RouteLoader() {
    return (
        <div className="flex min-h-screen items-center justify-center px-6">
            <div className="rounded-[32px] border border-white/70 bg-white/85 px-8 py-10 text-center shadow-[0_24px_80px_-36px_rgba(15,23,42,0.35)] backdrop-blur">
                <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-slate-900" />
                <p className="mt-5 font-display text-2xl text-slate-950">
                    Loading interface
                </p>
                <p className="mt-2 text-sm text-slate-600">
                    Preparing your dashboard...
                </p>
            </div>
        </div>
    );
}

/* Routes */
export default function AppRoutes() {
    return (
        <BrowserRouter>
            <AuthBootstrap>
                <Suspense fallback={<RouteLoader />}>
                    <Routes>
                        {/* Public Routes */}
                        <Route element={<Login />} path="/" />
                        <Route element={<Register />} path="/register" />

                        {/* Protected Routes */}
                        <Route
                            element={
                                <ProtectedRoute>
                                    <DashboardLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/leaves" element={<Leaves />} />
                            <Route path="/apply-leave" element={<ApplyLeave />} />

                            <Route
                                path="/admin/leaves"
                                element={
                                    <RoleGuard role="manager">
                                        <AdminLeaves />
                                    </RoleGuard>
                                }
                            />
                        </Route>

                        {/* Fallback */}
                        <Route path="*" element={<Navigate replace to="/" />} />
                    </Routes>
                </Suspense>
            </AuthBootstrap>
        </BrowserRouter>
    );
}
