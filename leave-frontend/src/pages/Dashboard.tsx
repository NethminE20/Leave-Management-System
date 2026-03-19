import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    ArrowRight,
    CalendarDays,
    CheckCheck,
    CircleAlert,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
    AlertCard,
    Button,
    LoadingState,
    PageHeader,
    Panel,
    StatCard,
} from "../components/ui";

import { getDashboard } from "../services/dashboardService";
import { useAuthStore } from "../store/authStore";

import type {
    DashboardSummary,
    DashboardAPIResponse,
} from "../types";

export default function Dashboard() {
    const user = useAuthStore((state) => state.user);

    const isAdmin = user?.role === "manager";

    const [data, setData] = useState<DashboardSummary>({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
    });

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = async (silent = false) => {
        if (!user) return;

        if (!silent) setIsLoading(true);

        try {
            const response = await getDashboard();
            const result = response.data.data as DashboardAPIResponse;

            setData({
                total: result.total_leaves ?? 0,
                pending: result.pending ?? 0,
                approved: result.approved ?? 0,
                rejected: result.rejected ?? 0,
            });

            setError("");
        } catch {
            setError("Dashboard could not be loaded. Please try again.");
        } finally {
            if (!silent) setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!user) return;
        loadDashboard();
    }, [user]);

    useEffect(() => {
        if (!user) return;

        const interval = setInterval(() => {
            loadDashboard(true);
        }, 15000);

        const handleFocus = () => loadDashboard(true);
        window.addEventListener("focus", handleFocus);

        return () => {
            clearInterval(interval);
            window.removeEventListener("focus", handleFocus);
        };
    }, [user]);

    if (!user || isLoading) {
        return (
            <LoadingState
                title="Loading dashboard"
                message="Fetching your leave insights..."
            />
        );
    }

    if (error) {
        return (
            <AlertCard
                intent="error"
                title="Error"
                message={error}
            />
        );
    }

    const approvalRate =
        data.total > 0
            ? Math.round((data.approved / data.total) * 100)
            : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <PageHeader
                eyebrow="Overview"
                title="Leave Dashboard"
                description={`Track ${isAdmin ? "team" : "your"
                    } leave activity and approvals.`}
                actions={
                    <>
                        <Link to="/leaves">
                            <Button variant="secondary">
                                View Leaves
                            </Button>
                        </Link>

                        {!isAdmin && (
                            <Link to="/apply-leave">
                                <Button>
                                    Apply Leave
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        )}
                    </>
                }
            />

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    accent="bg-slate-900"
                    title="Total Requests"
                    value={data.total}
                    description="All leave requests"
                    icon={<CalendarDays className="h-6 w-6" />}
                />

                <StatCard
                    accent="bg-amber-400"
                    title="Pending"
                    value={data.pending}
                    description="Awaiting approval"
                    icon={<CircleAlert className="h-6 w-6" />}
                />

                <StatCard
                    accent="bg-emerald-500"
                    title="Approved"
                    value={data.approved}
                    description="Approved requests"
                    icon={<CheckCheck className="h-6 w-6" />}
                />

                <StatCard
                    accent="bg-rose-500"
                    title="Rejected"
                    value={data.rejected}
                    description="Rejected requests"
                    icon={<CircleAlert className="h-6 w-6" />}
                />
            </div>

            {/* Approval Rate */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                <Panel>
                    <h2 className="text-xl font-semibold">
                        Approval Rate: {approvalRate}%
                    </h2>
                    <p className="text-sm text-slate-600 mt-2">
                        Based on total leave requests
                    </p>
                </Panel>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <Panel>
                    <h3 className="text-lg font-semibold mb-4">
                        Quick Actions
                    </h3>

                    <div className="space-y-3">
                        {!isAdmin && (
                            <Link to="/apply-leave">
                                <Button className="w-full justify-between">
                                    Apply for Leave
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        )}

                        <Link to="/leaves">
                            <Button variant="secondary" className="w-full">
                                View Leave History
                            </Button>
                        </Link>

                        {isAdmin && (
                            <Link to="/admin/leaves">
                                <Button variant="ghost" className="w-full">
                                    Manage Approvals
                                </Button>
                            </Link>
                        )}
                    </div>
                </Panel>
            </motion.div>
        </div>
    );
}