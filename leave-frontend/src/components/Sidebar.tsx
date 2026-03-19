import {
    CalendarCheck2,
    CalendarClock,
    ClipboardList,
    LayoutDashboard,
    Shield,
    X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { cn } from "../utils/cn";

/* Employee Navigation */
const employeeNavigation = [
    {
        icon: LayoutDashboard,
        label: "Overview",
        to: "/dashboard",
    },
    {
        icon: ClipboardList,
        label: "My leaves",
        to: "/leaves",
    },
    {
        icon: CalendarCheck2,
        label: "Apply leave",
        to: "/apply-leave",
    },
];

/* Admin Navigation */
const adminNavigation = [
    {
        icon: LayoutDashboard,
        label: "Overview",
        to: "/dashboard",
    },
    {
        icon: ClipboardList,
        label: "Leaves",
        to: "/leaves",
    },
    {
        icon: Shield,
        label: "Approvals",
        to: "/admin/leaves",
    },
];

export default function Sidebar({
    onClose,
    open,
}: {
    onClose: () => void;
    open: boolean;
}) {
    const user = useAuthStore((state) => state.user);

    /* Handle both admin + manager */
    const isAdmin =
        user?.role === "manager";

    /* Select navigation */
    const navigation = isAdmin
        ? adminNavigation
        : employeeNavigation;

    return (
        <>
            {/* Overlay */}
            <div
                aria-hidden={!open}
                className={cn(
                    "fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-sm transition lg:hidden",
                    open
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0",
                )}
                onClick={onClose}
            />

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-white/60 bg-slate-950 px-6 py-6 text-white shadow-[0_24px_80px_-24px_rgba(15,23,42,0.85)] transition-transform lg:translate-x-0",
                    open ? "translate-x-0" : "-translate-x-full",
                )}
            >
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-2xl bg-white/10 p-2">
                            <CalendarClock className="h-6 w-6 text-cyan-300" />
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                                Leave Management
                            </p>
                            <h1 className="font-display text-2xl">
                                Orbit Leave
                            </h1>
                        </div>
                    </div>

                    <button
                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 lg:hidden"
                        onClick={onClose}
                        type="button"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="mt-8 space-y-2">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    cn(
                                        "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                                        isActive
                                            ? "bg-white text-slate-950 shadow-lg"
                                            : "text-slate-300 hover:bg-white/10 hover:text-white",
                                    )
                                }
                            >
                                <Icon className="h-5 w-5" />
                                {item.label}
                            </NavLink>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}
