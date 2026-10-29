"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { cn } from "@/lib/utils";

export function JobForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({ resolver: standardSchemaResolver(jobFormSchema) });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      router.push(`/jobs/${jobId}`);
    },
  });

  function onSubmit(data: JobFormValues) {
    createJob.mutate({
      title: data.title,
      company: data.company,
      jdText: data.jdText,
      url: data.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1">
          Job Title <span className="text-red-500">*</span>
        </label>
        <input
          {...register("title")}
          placeholder="e.g. Senior Software Engineer"
          className={inputCls(!!errors.title)}
        />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1">
          Company <span className="text-red-500">*</span>
        </label>
        <input
          {...register("company")}
          placeholder="e.g. Acme Corp"
          className={inputCls(!!errors.company)}
        />
        {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1">
          Job URL <span className="text-[var(--muted)] text-xs">(optional)</span>
        </label>
        <input
          {...register("url")}
          placeholder="https://example.com/jobs/123"
          className={inputCls(!!errors.url)}
        />
        {errors.url && <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--fg)] mb-1">
          Job Description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder="Paste the full job description here…"
          className={cn(inputCls(!!errors.jdText), "resize-y font-mono text-xs")}
        />
        {errors.jdText && <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>}
      </div>

      {createJob.error && (
        <p role="alert" className="text-sm text-red-600">
          {createJob.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || createJob.isPending}
        className={cn(
          "rounded-lg px-5 py-2.5 text-sm font-semibold transition",
          "bg-[var(--primary)] text-[var(--primary-fg)]",
          "hover:opacity-90 disabled:opacity-50",
        )}
      >
        {createJob.isPending ? "Saving…" : "Save job"}
      </button>
    </form>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    "block w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition",
    "placeholder:text-[var(--muted)]",
    hasError
      ? "border-red-400 focus:ring-1 focus:ring-red-400"
      : "border-[var(--border)] focus:ring-1 focus:ring-[var(--primary)]",
  );
}
