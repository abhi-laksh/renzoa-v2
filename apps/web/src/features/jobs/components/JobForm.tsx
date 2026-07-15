"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { JOBS_LABELS } from "../constants";

const inputCls =
  "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]";
const labelCls = "block text-sm font-medium mb-1";
const errorCls = "mt-1 text-xs text-red-600";

export function JobForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess: ({ jobId }) => {
      router.push(`/jobs/${jobId}`);
    },
  });

  const onSubmit = async (values: JobFormValues) => {
    await createJob.mutateAsync({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className={labelCls} htmlFor="title">
          {JOBS_LABELS.titleLabel}
        </label>
        <input
          id="title"
          {...register("title")}
          placeholder="Senior Software Engineer"
          className={inputCls}
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        />
        {errors.title && <p className={errorCls}>{errors.title.message}</p>}
      </div>

      <div>
        <label className={labelCls} htmlFor="company">
          {JOBS_LABELS.companyLabel}
        </label>
        <input
          id="company"
          {...register("company")}
          placeholder="Acme Corp"
          className={inputCls}
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        />
        {errors.company && <p className={errorCls}>{errors.company.message}</p>}
      </div>

      <div>
        <label className={labelCls} htmlFor="url">
          {JOBS_LABELS.urlLabel}
        </label>
        <input
          id="url"
          {...register("url")}
          type="url"
          placeholder="https://linkedin.com/jobs/view/…"
          className={inputCls}
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        />
        {errors.url && <p className={errorCls}>{errors.url.message}</p>}
      </div>

      <div>
        <label className={labelCls} htmlFor="jdText">
          {JOBS_LABELS.jdLabel}
        </label>
        <textarea
          id="jdText"
          {...register("jdText")}
          rows={14}
          placeholder="Paste the full job description here…"
          className={inputCls}
          style={{ borderColor: "var(--border)", background: "var(--surface)", resize: "vertical" }}
        />
        {errors.jdText && <p className={errorCls}>{errors.jdText.message}</p>}
      </div>

      {createJob.error && (
        <p className={errorCls}>{createJob.error.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || createJob.isPending}
        className="rounded-lg px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50"
        style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
      >
        {isSubmitting || createJob.isPending ? JOBS_LABELS.saving : JOBS_LABELS.save}
      </button>
    </form>
  );
}
