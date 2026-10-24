"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { cn } from "@/lib/utils";

export function JobForm() {
  const router = useRouter();
  const createJob = trpc.jobs.create.useMutation({
    onSuccess(data) {
      router.push(`/jobs/${data.jobId}`);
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
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Job title <span className="text-red-500">*</span>
        </label>
        <input
          {...register("title")}
          placeholder="e.g. Senior Software Engineer"
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500",
            errors.title ? "border-red-400" : "border-neutral-300",
          )}
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Company <span className="text-red-500">*</span>
        </label>
        <input
          {...register("company")}
          placeholder="e.g. Acme Corp"
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500",
            errors.company ? "border-red-400" : "border-neutral-300",
          )}
        />
        {errors.company && (
          <p className="mt-1 text-xs text-red-500">{errors.company.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Job posting URL
        </label>
        <input
          {...register("url")}
          placeholder="https://..."
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500",
            errors.url ? "border-red-400" : "border-neutral-300",
          )}
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-500">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Job description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register("jdText")}
          rows={10}
          placeholder="Paste the full job description here…"
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500",
            errors.jdText ? "border-red-400" : "border-neutral-300",
          )}
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-500">{errors.jdText.message}</p>
        )}
      </div>

      {createJob.error && (
        <p className="text-sm text-red-500">
          {createJob.error.message || "Failed to save job. Please try again."}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || createJob.isPending}
        className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
      >
        {createJob.isPending ? "Saving…" : "Save job"}
      </button>
    </form>
  );
}
