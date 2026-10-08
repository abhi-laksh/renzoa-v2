"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";

export function JobForm() {
  const router = useRouter();
  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      router.push(`/jobs/${jobId}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: { title: "", company: "", jdText: "", url: "" },
  });

  const onSubmit = (values: JobFormValues) => {
    createJob.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Job title" error={errors.title?.message}>
          <input
            {...register("title")}
            placeholder="Software Engineer"
            className={inputCls(!!errors.title)}
          />
        </Field>
        <Field label="Company" error={errors.company?.message}>
          <input
            {...register("company")}
            placeholder="Acme Inc."
            className={inputCls(!!errors.company)}
          />
        </Field>
      </div>

      <Field label="Job URL" error={errors.url?.message} hint="Optional">
        <input
          {...register("url")}
          type="url"
          placeholder="https://example.com/jobs/123"
          className={inputCls(!!errors.url)}
        />
      </Field>

      <Field label="Job description" error={errors.jdText?.message}>
        <textarea
          {...register("jdText")}
          placeholder="Paste the full job description here…"
          rows={12}
          className={cn(inputCls(!!errors.jdText), "resize-y")}
        />
      </Field>

      {createJob.error && (
        <p className="text-sm text-red-600">
          {createJob.error.message ?? "Something went wrong. Please try again."}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-md px-5 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90 disabled:opacity-50"
          style={{ background: "var(--primary)" }}
        >
          {createJob.isPending ? "Saving…" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md px-4 py-2 text-sm text-muted transition hover:bg-border/60 hover:text-fg"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    "w-full rounded-md border bg-bg px-3 py-2 text-sm text-fg placeholder:text-muted/60 outline-none transition focus:ring-2 focus:ring-primary/30",
    hasError ? "border-red-400" : "border-border",
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-2">
        <label className="text-sm font-medium text-fg">{label}</label>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
