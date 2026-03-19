export type UserRole = "employee" | "manager";

export type LeaveStatus =
    | "pending"
    | "approved"
    | "rejected"
    | "cancelled";

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface Leave {
    id: number;
    employee_id: number;
    start_date: string;
    end_date: string;
    reason: string;
    status: LeaveStatus;
    employee?: User;

    created_at?: string;
    updated_at?: string;
}

export interface DashboardSummary {
    data: DashboardAPIResponse;
    total: number;
    pending: number;
    approved: number;
    rejected: number;
}

export type DashboardAPIResponse = {
    total_leaves?: number;
    pending?: number;
    approved?: number;
    rejected?: number;
};

export interface LoginPayload {
    email: string;
    password: string;
}

export interface LoginResponse {
    token: string;
}

export interface ApplyLeavePayload {
    start_date: string;
    end_date: string;
    reason: string;
}