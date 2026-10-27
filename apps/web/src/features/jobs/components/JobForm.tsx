"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues, MAX_JD_CHARS } from "../lib/job.schema";

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: standardSchemaResolver(jobFormSchema),
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess(data) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${data.jobId}`);
    },
  });

  const jdLength = watch("jdText")?.length ?? 0;

  function onSubmit(values: JobFormValues) {
    createJob.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {createJob.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {createJob.error.message}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
            Job title
          </label>
          <input
            {...register("title")}
            placeholder="Senior Software Engineer"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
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
            placeholder="Acme Corp"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
          />
          {errors.company && (
            <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">
          Job URL{" "}
          <span className="font-normal text-[var(--muted)]">(optional)</span>
        </label>
        <input
          {...register("url")}
          type="url"
          placeholder="https://jobs.example.com/posting/123"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-sm font-medium text-[var(--fg)]">
            Job description
          </label>
          <span
            className={`text-xs ${jdLength > MAX_JD_CHARS * 0.9 ? "text-red-600" : "text-[var(--muted)]"}`}
          >
            {jdLength.toLocaleString()} / {MAX_JD_CHARS.toLocaleString()}
          </span>
        </div>
        <textarea
          {...register("jdText")}
          rows={14}
          placeholder="Paste the full job description here…"
          className="w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm leading-relaxed outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-lg bg-[var(--primary)] px-5 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
        >
          {createJob.isPending ? "Saving…" : "Save job"}
        </button>
      </div>
    </form>
  );
}
