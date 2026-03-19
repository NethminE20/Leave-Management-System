import type { DashboardSummary } from "../types";
import api from "./api";

export const getDashboard = () => api.get<DashboardSummary>("/dashboard");
