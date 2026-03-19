import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";

import {
    AlertCard,
    Button,
    EmptyState,
    LoadingState,
    PageHeader,
    Panel,
    StatCard,
    StatusBadge,
} from "../components/ui";

import { formatDateRange } from "../lib/format";
import {
    cancelLeave,
    getMyLeaves,
    getAllLeaves,
    approveLeave,
    rejectLeave,
} from "../services/leaveService";

import { useAuthStore } from "../store/authStore";
import type { Leave } from "../types";

export default function Leaves() {
    const user = useAuthStore((state) => state.user);

    const isAdmin = user?.role === "manager" || user?.role === "admin";

    const [leaves, setLeaves] = useState<Leave[]>([]);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [actionLeaveId, setActionLeaveId] = useState<number | null>(null);

    const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
    const [page, setPage] = useState(1);
    const pageSize = 5;

    const loadLeaves = async () => {
        if (!user) return;

        setIsLoading(true);
        setError("");

        try {
            const role = user.role?.toLowerCase().trim();

            const response =
                role === "manager" || role === "admin"
                    ? await getAllLeaves()
                    : await getMyLeaves();

            const sorted = [...response].sort(
                (a, b) =>
                    new Date(b.start_date).getTime() -
                    new Date(a.start_date).getTime()
            );

            setLeaves(sorted);
        } catch (err) {
            console.error(err);
            setError("Failed to load leave history.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            void loadLeaves();
        }
    }, [user]);

    const handleCancel = async (id: number) => {
        setActionLeaveId(id);
        try {
            await cancelLeave(id);
            await loadLeaves();
        } catch {
            setError("Failed to cancel leave.");
        } finally {
            setActionLeaveId(null);
        }
    };

    const handleApprove = async (id: number) => {
        try {
            await approveLeave(id);
            await loadLeaves();
        } catch {
            setError("Failed to approve leave.");
        }
    };

    const handleReject = async (id: number) => {
        try {
            await rejectLeave(id);
            await loadLeaves();
        } catch {
            setError("Failed to reject leave.");
        }
    };

    if (!user || isLoading) {
        return (
            <LoadingState
                title="Loading requests"
                message="Fetching leave data..."
            />
        );
    }

    const filteredLeaves = leaves.filter((l) =>
        filter === "all" ? true : l.status === filter
    );

    const paginatedLeaves = filteredLeaves.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    const pendingCount = leaves.filter((l) => l.status === "pending").length;

    const role = user.role?.toLowerCase().trim();

    return (
        <div className="space-y-6">
            <PageHeader
                title="Your leave requests"
                eyebrow="Leave history"
                description=""
                actions={
                    !isAdmin && (
                        <Link to="/apply-leave">
                            <Button>
                                New request{" "}
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    )
                }
            />

            {error && <AlertCard intent="error" title="Error" message={error} />}

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <StatCard
                    title="Total"
                    value={leaves.length}
                    icon={<CalendarDays />}
                    accent=""
                    description=""
                />
                <StatCard
                    title="Pending"
                    value={pendingCount}
                    icon={<Clock3 />}
                    accent=""
                    description=""
                />
            </div>

            {/* Filters */}
            <div className="flex gap-2">
                {["all", "pending", "approved", "rejected"].map((f) => (
                    <Button
                        key={f}
                        variant={filter === f ? "primary" : "secondary"}
                        onClick={() => {
                            setFilter(f as any);
                            setPage(1);
                        }}
                    >
                        {f}
                    </Button>
                ))}
            </div>

            {/* ADMIN VIEW */}
            {isAdmin ? (
                <Panel>
                    <h2 className="text-lg font-semibold mb-4">All Leave Requests</h2>
                    <table className="w-full text-sm table-fixed">
                        <thead className="border-b bg-gray-50">
                            <tr>
                                <th className="text-left py-3 px-4 w-1/4">Employee</th>
                                <th className="text-left py-3 px-4 w-2/4">Dates</th>
                                <th className="text-center py-3 px-4 w-1/6">Status</th>
                                <th className="text-center py-3 px-4 w-1/6">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {paginatedLeaves.map((leave) => (
                                <tr key={leave.id} className="border-b hover:bg-gray-50">
                                    <td className="py-3 px-4">
                                        {leave.employee?.name}
                                    </td>

                                    <td className="py-3 px-4">
                                        {formatDateRange(
                                            leave.start_date,
                                            leave.end_date
                                        )}
                                    </td>

                                    <td className="py-3 px-4 text-center">
                                        <StatusBadge status={leave.status} />
                                    </td>

                                    <td className="py-3 px-4">
                                        <div className="flex justify-center gap-2">
                                            {leave.status === "pending" && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleApprove(leave.id)}
                                                    >
                                                        Approve
                                                    </Button>

                                                    <Button
                                                        size="sm"
                                                        variant="danger"
                                                        onClick={() => handleReject(leave.id)}
                                                    >
                                                        Reject
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Panel>
            ) : (
                /* EMPLOYEE VIEW */
                <>
                    {paginatedLeaves.length === 0 ? (
                        <EmptyState
                            title="No leave requests yet"
                            description="Create your first request"
                            action={
                                <Link to="/apply-leave">
                                    <Button>Create Request</Button>
                                </Link>
                            }
                        />
                    ) : (
                        paginatedLeaves.map((leave, i) => (
                            <motion.div
                                key={leave.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Panel className="flex justify-between">
                                    <div>
                                        <StatusBadge status={leave.status} />
                                        <h3 className="text-lg">
                                            {formatDateRange(
                                                leave.start_date,
                                                leave.end_date
                                            )}
                                        </h3>
                                        <p>{leave.reason}</p>
                                    </div>
                                    {leave.status === "pending" && (
                                        <Button
                                            variant="danger"
                                            isLoading={
                                                actionLeaveId === leave.id
                                            }
                                            onClick={() => handleCancel(leave.id)}
                                        >
                                            Cancel
                                        </Button>
                                    )}
                                </Panel>
                            </motion.div>
                        ))
                    )}
                </>
            )}

            {/* Pagination */}
            <div className="flex justify-center gap-2">
                <Button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                >
                    Prev
                </Button>

                <span className="px-4 py-2">Page {page}</span>

                <Button
                    disabled={page * pageSize >= filteredLeaves.length}
                    onClick={() => setPage(page + 1)}
                >
                    Next
                </Button>
            </div>
        </div>
    );
}