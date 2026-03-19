import { create } from "zustand";
import type { User } from "../types";

interface AuthState {
    isHydrating: boolean;
    token: string | null;
    user: User | null;
    logout: () => void;
    setAuth: (token: string, user: User) => void;
    setHydrating: (value: boolean) => void;
    setUser: (user: User | null) => void;
}

const initialToken =
    typeof window === "undefined" ? null : localStorage.getItem("token");

export const useAuthStore = create<AuthState>((set) => ({
    isHydrating: Boolean(initialToken),
    token: initialToken,
    user: null,

    setAuth: (token, user) => {
        localStorage.setItem("token", token);
        set({ isHydrating: false, token, user });
    },

    setUser: (user) => set({ user }),

    setHydrating: (value) => set({ isHydrating: value }),

    logout: () => {
        localStorage.removeItem("token");
        set({ isHydrating: false, token: null, user: null });
    },
}));
