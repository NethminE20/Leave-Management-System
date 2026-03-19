import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";

import { AlertCard, Button, TextInput } from "../components/ui";
import { registerUser } from "../services/authService";

type RegisterPayload = {
    name: string;
    email: string;
    password: string;
    role: "employee" | "manager";
};

export default function Register() {
    const navigate = useNavigate();
    const [error, setError] = useState("");

    const {
        formState: { errors, isSubmitting },
        handleSubmit,
        register,
    } = useForm<RegisterPayload>({
        defaultValues: {
            role: "employee",
        },
    });

    const onSubmit = async (data: RegisterPayload) => {
        setError("");

        try {
            await registerUser(data);
            navigate("/");
        } catch {
            setError("Registration failed. Please try again.");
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
                        Create Account
                    </p>
                    <h2 className="text-3xl font-semibold text-slate-900">
                        Join Leave System
                    </h2>
                    <p className="text-sm text-slate-600">
                        Register to manage leave requests
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <AlertCard
                        intent="error"
                        title="Registration Failed"
                        message={error}
                    />
                )}

                {/* Form */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg"
                >
                    {/* Name */}
                    <div>
                        <label className="text-sm font-medium text-slate-700">
                            Full Name
                        </label>
                        <TextInput
                            placeholder="John Doe"
                            {...register("name", {
                                required: "Name is required",
                            })}
                        />
                        {errors.name && (
                            <p className="text-sm text-red-500">
                                {errors.name.message}
                            </p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="text-sm font-medium text-slate-700">
                            Email
                        </label>
                        <TextInput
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
                                minLength: {
                                    value: 6,
                                    message: "Minimum 6 characters",
                                },
                            })}
                        />
                        {errors.password && (
                            <p className="text-sm text-red-500">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Role */}
                    <div>
                        <label className="text-sm font-medium text-slate-700">
                            Role
                        </label>
                        <select
                            className="w-full h-12 rounded-2xl border border-slate-200 px-4 text-sm"
                            {...register("role")}
                        >
                            <option value="employee">Employee</option>
                            <option value="manager">Admin</option>
                        </select>
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        isLoading={isSubmitting}
                    >
                        Register
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>

                    {/* Link */}
                    <p className="text-sm text-center text-slate-600">
                        Already have an account?{" "}
                        <Link
                            to="/"
                            className="text-slate-900 font-medium hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </form>
            </motion.div>
        </div>
    );
}