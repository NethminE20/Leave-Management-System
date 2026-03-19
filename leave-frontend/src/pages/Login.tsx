import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";

import { AlertCard, Button, TextInput } from "../components/ui";
import { getProfile, login } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import type { LoginPayload } from "../types";

export default function Login() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const token = useAuthStore((state) => state.token);
    const user = useAuthStore((state) => state.user);

    const [loginError, setLoginError] = useState("");

    const {
        formState: { errors, isSubmitting },
        handleSubmit,
        register,
    } = useForm<LoginPayload>();

    /* Redirect if already logged in */
    useEffect(() => {
        if (token && user) {
            navigate(
                user.role === "manager" ? "/admin/leaves" : "/dashboard",
                { replace: true }
            );
        }
    }, [token, user, navigate]);

    const onSubmit = async (data: LoginPayload) => {
        setLoginError("");

        try {
            const response = await login(data);

            /* Save token */
            localStorage.setItem("token", response.data.token);

            /* Fetch user profile */
            const profile = await getProfile();

            /* Save auth state */
            setAuth(response.data.token, profile.data);

            /* Redirect */
            navigate(
                profile.data.role === "manager"
                    ? "/admin/leaves"
                    : "/dashboard",
                { replace: true }
            );
        } catch (error: any) {
            localStorage.removeItem("token");

            setLoginError(
                error?.response?.data?.message ||
                "Invalid email or password"
            );
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-md space-y-6"
            >
                {/* Heading */}
                <div className="text-center space-y-2">
                    <p className="text-xs uppercase tracking-widest text-slate-500">
                        Secure Sign In
                    </p>
                    <h2 className="text-3xl font-semibold text-slate-900">
                        Access your workspace
                    </h2>
                    <p className="text-sm text-slate-600">
                        Sign in to manage leaves and approvals
                    </p>
                </div>

                {/* Error */}
                {loginError && (
                    <AlertCard
                        intent="error"
                        title="Login Failed"
                        message={loginError}
                    />
                )}

                {/* Form */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg"
                >
                    {/* Email */}
                    <div>
                        <label className="text-sm font-medium text-slate-700">
                            Email
                        </label>
                        <TextInput
                            type="email"
                            placeholder="name@company.com"
                            {...register("email", {
                                required: "Email is required",
                            })}
                        />
                        {errors.email && (
                            <p className="text-sm text-red-500">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="text-sm font-medium text-slate-700">
                            Password
                        </label>
                        <TextInput
                            type="password"
                            placeholder="Enter password"
                            {...register("password", {
                                required: "Password is required",
                            })}
                        />
                        {errors.password && (
                            <p className="text-sm text-red-500">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Button */}
                    <Button
                        type="submit"
                        className="w-full"
                        isLoading={isSubmitting}
                    >
                        Sign in
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>

                    {/* Register Link */}
                    <p className="text-sm text-center text-slate-600">
                        Don’t have an account?{" "}
                        <Link
                            to="/register"
                            className="font-medium text-slate-900 hover:underline"
                        >
                            Register
                        </Link>
                    </p>
                </form>
            </motion.div>
        </div>
    );
}