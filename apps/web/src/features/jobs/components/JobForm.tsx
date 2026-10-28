"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { cn } from "@/lib/utils";

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
  });

  const createMut = trpc.jobs.create.useMutation({
    onSuccess(data) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${data.jobId}`);
    },
  });

  async function onSubmit(values: JobFormValues) {
    await createMut.mutateAsync({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
          Job title
        </label>
        <input
          {...register("title")}
          placeholder="e.g. Senior Software Engineer"
          className={cn(
            "w-full rounded-md border bg-[var(--surface)] px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-[var(--primary)]/30",
            errors.title ? "border-red-400" : "border-[var(--border)]",
          )}
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
          Company
        </label>
        <input
          {...register("company")}
          placeholder="e.g. Acme Corp"
          className={cn(
            "w-full rounded-md border bg-[var(--surface)] px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-[var(--primary)]/30",
            errors.company ? "border-red-400" : "border-[var(--border)]",
          )}
        />
        {errors.company && (
          <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
          Job posting URL{" "}
          <span className="font-normal text-[var(--muted)]">(optional)</span>
        </label>
        <input
          {...register("url")}
          type="url"
          placeholder="https://..."
          className={cn(
            "w-full rounded-md border bg-[var(--surface)] px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-[var(--primary)]/30",
            errors.url ? "border-red-400" : "border-[var(--border)]",
          )}
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
          Job description
        </label>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder="Paste the full job description here…"
          className={cn(
            "w-full resize-y rounded-md border bg-[var(--surface)] px-3 py-2 font-mono text-sm leading-relaxed outline-none transition focus:ring-2 focus:ring-[var(--primary)]/30",
            errors.jdText ? "border-red-400" : "border-[var(--border)]",
          )}
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>
        )}
        <p className="mt-1 text-xs text-[var(--muted)]">Max 32 KB.</p>
      </div>

      {createMut.error && (
        <p role="alert" className="text-sm text-red-600">
          {createMut.error.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createMut.isPending}
          className="rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
        >
          {createMut.isPending ? "Saving…" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[var(--border)] px-5 py-2 text-sm text-[var(--fg)] transition hover:bg-[var(--border)]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
