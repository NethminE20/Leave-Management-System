import type { ApplyLeavePayload, Leave } from "../types";
import api from "./api";

export const getMyLeaves = async () => {
    const res = await api.get("/leave/my");
    return res.data.data;
};

export const getAllLeaves = async () => {
    const res = await api.get("/leave");
    return res.data.data;
};

export const applyLeave = (data: ApplyLeavePayload) =>
    api.post<Leave>("/leave", data);

export const cancelLeave = (id: number) => api.put(`/leave/${id}/cancel`);

export const approveLeave = (id: number) =>
    api.put(`/admin/leave/${id}/approve`);

export const rejectLeave = (id: number) =>
    api.put(`/admin/leave/${id}/reject`);
