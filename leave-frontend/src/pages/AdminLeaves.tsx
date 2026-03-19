import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCheck, Clock3, ShieldAlert, XCircle } from "lucide-react";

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

import { formatDateRange, getLeaveDays } from "../lib/format";
import {
    approveLeave,
    getAllLeaves,
    rejectLeave,
} from "../services/leaveService";
import { useAuthStore } from "../store/authStore";
import type { Leave } from "../types";

export default function AdminLeaves() {
    const [action, setAction] = useState<{
        id: number;
        type: "approve" | "reject";
    } | null>(null);

    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [leaves, setLeaves] = useState<Leave[]>([]);

    // Fetching user information
    const user = useAuthStore((state) => state.user);

    // Ensure user is loaded
    useEffect(() => {
        if (!user) {
            return;
        }
        loadLeaves();
    }, [user]);

    // Loading leaves
    const loadLeaves = async () => {
        if (!user) return;

        setIsLoading(true);
        setError("");

        try {
            const role = user?.role?.toLowerCase().trim();

            const response = await getAllLeaves();

            const data =
                Array.isArray(response)
                    ? response
                    : response?.data?.data ?? [];

            const sorted = [...data].sort(
                (a, b) =>
                    new Date(b.start_date).getTime() -
                    new Date(a.start_date).getTime()
            );

            setLeaves(sorted);
        } catch (err) {
            console.error("LOAD ERROR:", err);
            setError(
                "The approvals queue could not be loaded right now. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleDecision = async (
        leaveId: number,
        decision: "approve" | "reject"
    ) => {
        setAction({ id: leaveId, type: decision });

        try {
            if (decision === "approve") {
                await approveLeave(leaveId);
            } else {
                await rejectLeave(leaveId);
            }

            await loadLeaves();
        } catch {
            setError(
                "We could not update that leave request. Please retry the action."
            );
        } finally {
            setAction(null);
        }
    };

    if (isLoading) {
        return (
            <LoadingState
                message="Loading the latest employee leave requests for review."
                title="Loading approvals"
            />
        );
    }

    const pendingCount = leaves.filter((leave) => leave.status === "pending").length;
    const approvedCount = leaves.filter((leave) => leave.status === "approved").length;

    return (
        <div className="space-y-6">
            <PageHeader
                description="Review each employee request with clear context, current status, and quick decision controls."
                eyebrow="Manager queue"
                title="Leave approvals"
            />

            {error ? (
                <AlertCard
                    intent="error"
                    message={error}
                    title="Approval queue unavailable"
                />
            ) : null}

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    accent="bg-amber-400"
                    description="Requests that still need a manager decision."
                    icon={<Clock3 className="h-6 w-6" />}
                    title="Pending review"
                    value={pendingCount}
                />
                <StatCard
                    accent="bg-emerald-500"
                    description="Requests already approved by management."
                    icon={<CheckCheck className="h-6 w-6" />}
                    title="Approved"
                    value={approvedCount}
                />
                <StatCard
                    accent="bg-slate-900"
                    description="Total requests currently visible in the queue."
                    icon={<ShieldAlert className="h-6 w-6" />}
                    title="Total records"
                    value={leaves.length}
                />
            </div>

            {leaves.length === 0 ? (
                <EmptyState
                    description="When employees submit requests, they will appear here for review and action."
                    title="No requests in the approval queue"
                />
            ) : (
                <motion.div
                    animate={{ opacity: 1, y: 0 }}
                    initial={{ opacity: 0, y: 18 }}
                    transition={{ duration: 0.35 }}
                >
                    <Panel className="overflow-hidden p-0">
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left">
                                <thead className="border-b border-slate-200 bg-slate-50/90 text-xs uppercase tracking-[0.22em] text-slate-500">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Employee</th>
                                        <th className="px-6 py-4 font-semibold">Dates</th>
                                        <th className="px-6 py-4 font-semibold">Duration</th>
                                        <th className="px-6 py-4 font-semibold">Reason</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                        <th className="px-6 py-4 font-semibold">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-200">
                                    {leaves.map((leave) => (
                                        <tr
                                            className="align-top text-sm text-slate-700"
                                            key={leave.id}
                                        >
                                            <td className="px-6 py-5">
                                                <div className="space-y-1">
                                                    <p className="font-semibold text-slate-950">
                                                        {leave.employee?.name ?? "Employee"}
                                                    </p>
                                                    <p className="text-slate-500">
                                                        {leave.employee?.email ?? "--"}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 font-medium text-slate-950">
                                                {formatDateRange(
                                                    leave.start_date,
                                                    leave.end_date,
                                                )}
                                            </td>
                                            <td className="px-6 py-5">
                                                {getLeaveDays(
                                                    leave.start_date,
                                                    leave.end_date,
                                                )}{" "}
                                                day(s)
                                            </td>
                                            <td className="px-6 py-5">
                                                <p className="max-w-md leading-7 text-slate-600">
                                                    {leave.reason}
                                                </p>
                                            </td>
                                            <td className="px-6 py-5">
                                                <StatusBadge status={leave.status} />
                                            </td>
                                            <td className="px-6 py-5">
                                                {leave.status === "pending" ? (
                                                    <div className="flex flex-wrap gap-3">
                                                        <Button
                                                            isLoading={
                                                                action?.id === leave.id &&
                                                                action.type === "approve"
                                                            }
                                                            onClick={() =>
                                                                handleDecision(
                                                                    leave.id,
                                                                    "approve",
                                                                )
                                                            }
                                                            variant="success"
                                                        >
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            isLoading={
                                                                action?.id === leave.id &&
                                                                action.type === "reject"
                                                            }
                                                            onClick={() =>
                                                                handleDecision(
                                                                    leave.id,
                                                                    "reject",
                                                                )
                                                            }
                                                            variant="danger"
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                            Reject
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-slate-500">
                                                        Decision completed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Panel>
                </motion.div>
            )}
        </div>
    );
}