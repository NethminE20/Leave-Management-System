import type {
    ButtonHTMLAttributes,
    HTMLAttributes,
    InputHTMLAttributes,
    PropsWithChildren,
    ReactNode,
    TextareaHTMLAttributes,
} from "react";
import { motion } from "framer-motion";
import {
    AlertCircle,
    CalendarRange,
    CheckCircle2,
    LoaderCircle,
} from "lucide-react";
import type { LeaveStatus } from "../types";
import { formatStatus, statusTone } from "../lib/format";
import { cn } from "../utils/cn";

type ButtonVariant =
    | "primary"
    | "secondary"
    | "ghost"
    | "danger"
    | "success";

const buttonVariants: Record<ButtonVariant, string> = {
    primary:
        "bg-slate-950 text-white shadow-[0_18px_40px_-18px_rgba(15,23,42,0.65)] hover:bg-slate-800",
    secondary:
        "border border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    danger:
        "bg-rose-600 text-white shadow-[0_16px_36px_-18px_rgba(225,29,72,0.8)] hover:bg-rose-500",
    success:
        "bg-emerald-600 text-white shadow-[0_16px_36px_-18px_rgba(5,150,105,0.8)] hover:bg-emerald-500",
};

export function Button({
    className,
    children,
    disabled,
    isLoading = false,
    variant = "primary",
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
    isLoading?: boolean;
    variant?: ButtonVariant;
}) {
    return (
        <button
            className={cn(
                "inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
                buttonVariants[variant],
                className,
            )}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : null}
            {children}
        </button>
    );
}

export function Panel({
    children,
    className,
    ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
    return (
        <div
            className={cn(
                "rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.35)] backdrop-blur",
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export function PageHeader({
    actions,
    description,
    eyebrow,
    title,
}: {
    actions?: ReactNode;
    description: string;
    eyebrow: string;
    title: string;
}) {
    return (
        <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
            initial={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
        >
            <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    {eyebrow}
                </p>
                <div className="space-y-2">
                    <h1 className="font-display text-3xl text-slate-950 sm:text-4xl">
                        {title}
                    </h1>
                    <p className="text-sm leading-6 text-slate-600 sm:text-base">
                        {description}
                    </p>
                </div>
            </div>
            {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
        </motion.div>
    );
}

export function StatCard({
    accent,
    description,
    icon,
    title,
    value,
}: {
    accent: string;
    description: string;
    icon: ReactNode;
    title: string;
    value: number | string;
}) {
    return (
        <Panel className="relative overflow-hidden">
            <div
                className={cn(
                    "absolute inset-x-6 top-0 h-1 rounded-full",
                    accent,
                )}
            />
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <div className="font-display text-4xl text-slate-950">{value}</div>
                    <p className="text-sm leading-6 text-slate-600">{description}</p>
                </div>
                <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                    {icon}
                </div>
            </div>
        </Panel>
    );
}

export function StatusBadge({ status }: { status: LeaveStatus }) {
    const tone = statusTone(status);

    const classes =
        tone === "success"
            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
            : tone === "danger"
              ? "bg-rose-50 text-rose-700 ring-rose-200"
              : tone === "muted"
                ? "bg-slate-100 text-slate-600 ring-slate-200"
                : "bg-amber-50 text-amber-700 ring-amber-200";

    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset",
                classes,
            )}
        >
            {formatStatus(status)}
        </span>
    );
}

export function EmptyState({
    action,
    description,
    title,
}: {
    action?: ReactNode;
    description: string;
    title: string;
}) {
    return (
        <Panel className="flex min-h-72 flex-col items-center justify-center text-center">
            <div className="rounded-3xl bg-slate-100 p-4 text-slate-700">
                <CalendarRange className="h-8 w-8" />
            </div>
            <div className="mt-5 space-y-2">
                <h2 className="font-display text-2xl text-slate-950">{title}</h2>
                <p className="mx-auto max-w-md text-sm leading-6 text-slate-600">
                    {description}
                </p>
            </div>
            {action ? <div className="mt-6">{action}</div> : null}
        </Panel>
    );
}

export function LoadingState({
    message = "We are preparing your workspace.",
    title = "Loading",
}: {
    message?: string;
    title?: string;
}) {
    return (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center text-slate-600">
            <LoaderCircle className="h-8 w-8 animate-spin text-slate-900" />
            <div className="space-y-1">
                <p className="font-semibold text-slate-950">{title}</p>
                <p className="text-sm">{message}</p>
            </div>
        </div>
    );
}

export function AlertCard({
    intent = "info",
    message,
    title,
}: {
    intent?: "error" | "info" | "success";
    message: string;
    title: string;
}) {
    const style =
        intent === "error"
            ? "border-rose-200 bg-rose-50 text-rose-700"
            : intent === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-sky-200 bg-sky-50 text-sky-700";

    const Icon =
        intent === "error"
            ? AlertCircle
            : intent === "success"
              ? CheckCircle2
              : AlertCircle;

    return (
        <div
            className={cn(
                "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm",
                style,
            )}
        >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-1">
                <p className="font-semibold">{title}</p>
                <p>{message}</p>
            </div>
        </div>
    );
}

export function TextInput({
    className,
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            className={cn(
                "h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-200/70",
                className,
            )}
            {...props}
        />
    );
}

export function TextArea({
    className,
    ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <textarea
            className={cn(
                "min-h-32 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-200/70",
                className,
            )}
            {...props}
        />
    );
}
