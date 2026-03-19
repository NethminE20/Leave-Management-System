import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

export default function DashboardLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="relative min-h-screen">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute left-[-10%] top-[-8rem] h-80 w-80 rounded-full bg-cyan-200/40 blur-3xl" />
                <div className="absolute right-[-8%] top-32 h-96 w-96 rounded-full bg-fuchsia-200/35 blur-3xl" />
                <div className="absolute bottom-[-8rem] left-1/3 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl" />
            </div>

            <div className="relative flex min-h-screen">
                <Sidebar
                    onClose={() => setIsSidebarOpen(false)}
                    open={isSidebarOpen}
                />

                <div className="flex min-h-screen flex-1 flex-col lg:pl-80">
                    <Navbar onOpenSidebar={() => setIsSidebarOpen(true)} />
                    <main className="flex-1 px-4 pb-8 pt-6 sm:px-6 lg:px-10">
                        <div className="mx-auto w-full max-w-7xl">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
