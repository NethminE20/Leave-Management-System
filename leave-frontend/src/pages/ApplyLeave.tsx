import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { SendHorizontal } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import {
    AlertCard,
    Button,
    PageHeader,
    Panel,
    TextArea,
    TextInput,
} from "../components/ui";
import { getLeaveDays } from "../lib/format";
import { applyLeave } from "../services/leaveService";
import type { ApplyLeavePayload } from "../types";

const leaveSchema = z
    .object({
        start_date: z.string().min(1, "Start date is required"),
        end_date: z.string().min(1, "End date is required"),
        reason: z
            .string()
            .min(8, "Reason should be at least 8 characters long")
            .max(300, "Reason should stay under 300 characters"),
    })
    .refine(
        (values) => new Date(values.end_date) >= new Date(values.start_date),
        {
            message: "End date must be the same as or after the start date",
            path: ["end_date"],
        },
    );

export default function ApplyLeave() {
    const [submitState, setSubmitState] = useState<{
        intent: "error" | "success";
        message: string;
    } | null>(null);

    const {
        control,
        formState: { errors, isSubmitting },
        handleSubmit,
        register,
        reset,
    } = useForm<ApplyLeavePayload>({
        defaultValues: {
            end_date: "",
            reason: "",
            start_date: "",
        },
        resolver: zodResolver(leaveSchema),
    });

    const [startDate, endDate, reason] = useWatch({
        control,
        name: ["start_date", "end_date", "reason"],
    });

    const days = startDate && endDate ? getLeaveDays(startDate, endDate) : 0;

    const onSubmit = async (data: ApplyLeavePayload) => {
        setSubmitState(null);

        try {
            await applyLeave(data);
            setSubmitState({
                intent: "success",
                message:
                    "Your leave request has been submitted successfully and is now awaiting review.",
            });
            reset();
        } catch {
            setSubmitState({
                intent: "error",
                message:
                    "We could not submit this request right now. Please check the details and try again.",
            });
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                description="Create a clear, review-ready leave request with exact dates and enough context for fast approval."
                eyebrow="New request"
                title="Apply for leave"
            />

            <div className="grid gap-6 xl:grid-cols-[0.95fr_0.45fr]">
                <motion.div
                    animate={{ opacity: 1, y: 0 }}
                    initial={{ opacity: 0, y: 18 }}
                    transition={{ duration: 0.35 }}
                >
                    <Panel className="space-y-6">
                        {submitState ? (
                            <AlertCard
                                intent={submitState.intent}
                                message={submitState.message}
                                title={
                                    submitState.intent === "success"
                                        ? "Request submitted"
                                        : "Submission failed"
                                }
                            />
                        ) : null}

                        <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
                            <div className="grid gap-5 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label
                                        className="text-sm font-semibold text-slate-700"
                                        htmlFor="start_date"
                                    >
                                        Start date
                                    </label>
                                    <TextInput
                                        id="start_date"
                                        type="date"
                                        {...register("start_date")}
                                    />
                                    {errors.start_date ? (
                                        <p className="text-sm text-rose-600">
                                            {errors.start_date.message}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="space-y-2">
                                    <label
                                        className="text-sm font-semibold text-slate-700"
                                        htmlFor="end_date"
                                    >
                                        End date
                                    </label>
                                    <TextInput
                                        id="end_date"
                                        type="date"
                                        {...register("end_date")}
                                    />
                                    {errors.end_date ? (
                                        <p className="text-sm text-rose-600">
                                            {errors.end_date.message}
                                        </p>
                                    ) : null}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label
                                    className="text-sm font-semibold text-slate-700"
                                    htmlFor="reason"
                                >
                                    Reason
                                </label>
                                <TextArea
                                    id="reason"
                                    placeholder="Briefly explain the reason for your leave request."
                                    {...register("reason")}
                                />
                                <div className="flex items-center justify-between gap-3">
                                    {errors.reason ? (
                                        <p className="text-sm text-rose-600">
                                            {errors.reason.message}
                                        </p>
                                    ) : (
                                        <p className="text-sm text-slate-500">
                                            Clear details help managers approve faster.
                                        </p>
                                    )}
                                    <span className="text-xs text-slate-400">
                                        {reason?.length ?? 0}/300
                                    </span>
                                </div>
                            </div>

                            <div className="pt-2">
                                <Button isLoading={isSubmitting} type="submit">
                                    <SendHorizontal className="h-4 w-4" />
                                    Submit leave request
                                </Button>
                            </div>
                        </form>
                    </Panel>
                </motion.div>
            </div>
        </div>
    );
}
