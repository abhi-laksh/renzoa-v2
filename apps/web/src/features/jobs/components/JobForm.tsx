"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { JOB_FORM_LABELS } from "../constants";
import { cn } from "@/lib/utils";

interface JobFormProps {
  onSubmit: (values: JobFormValues) => void;
  isPending?: boolean;
  error?: string | null;
  defaultValues?: Partial<JobFormValues>;
  submitLabel?: string;
}

export function JobForm({
  onSubmit,
  isPending,
  error,
  defaultValues,
  submitLabel = "Save job",
}: JobFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JobFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(jobFormSchema as any),
    defaultValues: defaultValues ?? { title: "", company: "", jdText: "", url: "" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={JOB_FORM_LABELS.title} error={errors.title?.message}>
          <input
            {...register("title")}
            placeholder={JOB_FORM_LABELS.titlePlaceholder}
            className={inputCls(!!errors.title)}
          />
        </Field>
        <Field label={JOB_FORM_LABELS.company} error={errors.company?.message}>
          <input
            {...register("company")}
            placeholder={JOB_FORM_LABELS.companyPlaceholder}
            className={inputCls(!!errors.company)}
          />
        </Field>
      </div>

      <Field label={JOB_FORM_LABELS.url} error={errors.url?.message}>
        <input
          {...register("url")}
          type="url"
          placeholder={JOB_FORM_LABELS.urlPlaceholder}
          className={inputCls(!!errors.url)}
        />
      </Field>

      <Field label={JOB_FORM_LABELS.jdText} error={errors.jdText?.message}>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder={JOB_FORM_LABELS.jdTextPlaceholder}
          className={cn(inputCls(!!errors.jdText), "resize-y")}
        />
      </Field>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className={submitBtnCls}>
          {isPending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#2a1a10]">{label}</label>
      {children}
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    "rounded-lg border bg-[#fdf8ec] px-3 py-2 text-sm text-[#2a1a10] outline-none transition placeholder:text-[#7a6553]/60",
    "focus:border-[#5a3825]/60 focus:ring-2 focus:ring-[#5a3825]/10",
    hasError ? "border-red-400" : "border-[#d9c9ad]",
  );
}

const submitBtnCls =
  "rounded-full bg-[#5a3825] px-6 py-2 text-sm font-semibold text-[#fdf8ec] shadow transition hover:bg-[#5a3825]/85 disabled:opacity-50";
