import type { LeaveStatus, UserRole } from "../types";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

export function formatDate(date: string) {
    if (!date) {
        return "--";
    }

    const value = new Date(date);
    if (Number.isNaN(value.getTime())) {
        return date;
    }

    return dateFormatter.format(value);
}

export function formatDateRange(startDate: string, endDate: string) {
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

export function getLeaveDays(startDate: string, endDate: string) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return 0;
    }

    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)) + 1);
}

export function formatRole(role: UserRole) {
    return role === "manager" ? "Manager" : "Employee";
}

export function formatStatus(status: LeaveStatus) {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

export function statusTone(status: LeaveStatus) {
    switch (status) {
        case "approved":
            return "success";
        case "rejected":
            return "danger";
        case "cancelled":
            return "muted";
        default:
            return "warning";
    }
}
