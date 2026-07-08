"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 transition";

const labelClass = "block text-sm font-medium text-[var(--fg)] mb-1";
const errorClass = "mt-1 text-xs text-red-600";

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: standardSchemaResolver(jobFormSchema),
  });

  const create = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${jobId}`);
    },
  });

  async function onSubmit(values: JobFormValues) {
    await create.mutateAsync({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label htmlFor="title" className={labelClass}>
          Job title
        </label>
        <input id="title" {...register("title")} className={inputClass} placeholder="Senior Software Engineer" />
        {errors.title && <p className={errorClass}>{errors.title.message}</p>}
      </div>

      <div>
        <label htmlFor="company" className={labelClass}>
          Company
        </label>
        <input id="company" {...register("company")} className={inputClass} placeholder="Acme Corp" />
        {errors.company && <p className={errorClass}>{errors.company.message}</p>}
      </div>

      <div>
        <label htmlFor="url" className={labelClass}>
          Job posting URL{" "}
          <span className="font-normal text-[var(--muted)]">(optional)</span>
        </label>
        <input
          id="url"
          {...register("url")}
          className={inputClass}
          placeholder="https://example.com/jobs/123"
          type="url"
        />
        {errors.url && <p className={errorClass}>{errors.url.message}</p>}
      </div>

      <div>
        <label htmlFor="jdText" className={labelClass}>
          Job description
        </label>
        <textarea
          id="jdText"
          {...register("jdText")}
          rows={12}
          className={cn(inputClass, "resize-y")}
          placeholder="Paste the full job description here…"
        />
        {errors.jdText && <p className={errorClass}>{errors.jdText.message}</p>}
      </div>

      {create.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          {create.error.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || create.isPending}
          className="rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
        >
          {create.isPending ? "Saving…" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--border)]/40"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
