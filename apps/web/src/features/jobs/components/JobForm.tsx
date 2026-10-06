"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { JOBS_LABELS } from "../constants";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";

interface JobFormProps {
  onSuccess?: (jobId: string) => void;
}

export function JobForm({ onSuccess }: JobFormProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: { title: "", company: "", jdText: "", url: "" },
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      if (onSuccess) {
        onSuccess(jobId);
      } else {
        router.push(`/jobs/${jobId}`);
      }
    },
  });

  function onSubmit(values: JobFormValues) {
    createJob.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  const fieldClass =
    "w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#5a3825] focus:outline-none focus:ring-1 focus:ring-[#5a3825] disabled:opacity-60";

  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-neutral-700">
          Job title <span className="text-red-500">*</span>
        </label>
        <input
          {...register("title")}
          placeholder="Senior Software Engineer"
          disabled={isSubmitting || createJob.isPending}
          className={fieldClass}
        />
        {errors.title && <p className={errorClass}>{errors.title.message}</p>}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-neutral-700">
          Company <span className="text-red-500">*</span>
        </label>
        <input
          {...register("company")}
          placeholder="Acme Corp"
          disabled={isSubmitting || createJob.isPending}
          className={fieldClass}
        />
        {errors.company && <p className={errorClass}>{errors.company.message}</p>}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-neutral-700">
          Job listing URL
        </label>
        <input
          {...register("url")}
          type="url"
          placeholder={JOBS_LABELS.urlPlaceholder}
          disabled={isSubmitting || createJob.isPending}
          className={fieldClass}
        />
        {errors.url && <p className={errorClass}>{errors.url.message}</p>}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-neutral-700">
          Job description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder={JOBS_LABELS.jdPlaceholder}
          disabled={isSubmitting || createJob.isPending}
          className={`${fieldClass} resize-y`}
        />
        {errors.jdText && <p className={errorClass}>{errors.jdText.message}</p>}
      </div>

      {createJob.error && (
        <p role="alert" className="text-sm text-red-600">
          {createJob.error.message}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-full bg-[#5a3825] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#5a3825]/90 disabled:opacity-60"
        >
          {createJob.isPending ? "Saving…" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          disabled={isSubmitting || createJob.isPending}
          className="text-sm text-neutral-500 hover:text-neutral-800 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
