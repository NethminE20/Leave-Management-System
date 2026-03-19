import type { LoginPayload, LoginResponse, User } from "../types";
import api from "./api";

export const login = (data: LoginPayload) =>
    api.post<LoginResponse>("/login", data);

export const getProfile = () => api.get<User>("/user/profile");

export const registerUser = (data: {
    name: string;
    email: string;
    password: string;
    role: string;
}) => {
    return api.post("/register", data);
};

export const updateProfile = (data: { name: string; email: string }) =>
    api.put("/user/profile", data);
