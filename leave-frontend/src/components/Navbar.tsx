import { LogOut, Menu, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { Button } from "./ui";
import { useState, useEffect } from "react";
import { updateProfile } from "../services/authService";

export default function Navbar({
    onOpenSidebar,
}: {
    onOpenSidebar: () => void;
}) {
    const logout = useAuthStore((state) => state.logout);
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setName(user.name || "");
            setEmail(user.email || "");
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate("/", { replace: true });
    };

    const handleUpdate = async () => {
        try {
            setLoading(true);

            const res = await updateProfile({ name, email });

            setUser(res.data.data);

            setOpen(false);
        } catch (err) {
            alert("Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    const isAdmin = user?.role === "manager";

    const displayName = isAdmin
        ? "Admin"
        : user?.name || "User";

    const displayRole = isAdmin
        ? "Admin"
        : user?.role
            ? "Employee"
            : "Guest";

    return (
        <>
            <header className="sticky top-0 z-20 border-b border-white/70 bg-white/70 backdrop-blur-xl">
                <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">

                    {/* LEFT */}
                    <div className="flex items-center gap-3">
                        <button
                            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm transition hover:border-slate-300 lg:hidden"
                            onClick={onOpenSidebar}
                            type="button"
                        >
                            <Menu className="h-5 w-5" />
                        </button>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                                Leave Operations
                            </p>

                            <p className="font-display text-xl text-slate-950">
                                Welcome back
                                {isAdmin
                                    ? ", Admin"
                                    : user?.name
                                        ? `, ${user.name}`
                                        : ""}
                            </p>
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div className="flex items-center gap-3">

                        {/* USER INFO (CLICKABLE) */}
                        <div
                            onClick={() => setOpen(true)}
                            className="hidden cursor-pointer items-center gap-3 rounded-2xl border border-white/70 bg-white/80 px-4 py-2 shadow-sm sm:flex hover:bg-slate-100 transition"
                        >
                            <div className="rounded-xl bg-slate-100 p-2 text-slate-700">
                                <ShieldCheck className="h-4 w-4" />
                            </div>

                            <div className="text-right">
                                <p className="text-sm font-semibold text-slate-950">
                                    {displayName}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {displayRole}
                                </p>
                            </div>
                        </div>

                        {/* LOGOUT BUTTON */}
                        <Button
                            className="hidden sm:inline-flex"
                            onClick={handleLogout}
                            variant="secondary"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </Button>

                        <button
                            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 sm:hidden"
                            onClick={handleLogout}
                            type="button"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/*PROFILE MODAL */}
            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.25)] space-y-5 animate-[fadeIn_.25s_ease]">

                        {/* Header */}
                        <div className="space-y-1">
                            <h2 className="text-xl font-semibold text-slate-900">
                                Update Profile
                            </h2>
                            <p className="text-sm text-slate-500">
                                Keep your account information up to date
                            </p>
                        </div>

                        {/* Inputs */}
                        <div className="space-y-4">
                            <div className="relative">
                                <input
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Full name"
                                />
                            </div>

                            <div className="relative">
                                <input
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Email address"
                                />
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                onClick={() => setOpen(false)}
                                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleUpdate}
                                className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}