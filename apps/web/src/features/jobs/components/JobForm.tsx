"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";
import {
  JOB_FORM_COMPANY_LABEL,
  JOB_FORM_JD_LABEL,
  JOB_FORM_SUBMIT_CREATE,
  JOB_FORM_SUBMIT_PENDING,
  JOB_FORM_TITLE_LABEL,
  JOB_FORM_URL_LABEL,
} from "../constants";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${jobId}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({ resolver: zodResolver(jobFormSchema) });

  const isPending = isSubmitting || createJob.isPending;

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
      <Field label={JOB_FORM_TITLE_LABEL} error={errors.title?.message}>
        <input
          {...register("title")}
          placeholder="Senior Software Engineer"
          className={inputClass(!!errors.title)}
        />
      </Field>

      <Field label={JOB_FORM_COMPANY_LABEL} error={errors.company?.message}>
        <input
          {...register("company")}
          placeholder="Acme Corp"
          className={inputClass(!!errors.company)}
        />
      </Field>

      <Field label={JOB_FORM_URL_LABEL} error={errors.url?.message}>
        <input
          {...register("url")}
          type="url"
          placeholder="https://linkedin.com/jobs/…"
          className={inputClass(!!errors.url)}
        />
      </Field>

      <Field label={JOB_FORM_JD_LABEL} error={errors.jdText?.message}>
        <textarea
          {...register("jdText")}
          rows={14}
          placeholder="Paste the full job description here…"
          className={cn(inputClass(!!errors.jdText), "resize-y")}
        />
      </Field>

      {createJob.error && (
        <p role="alert" className="text-sm text-red-700">
          {createJob.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center rounded-lg bg-[--primary] px-5 py-2.5 text-sm font-medium text-[--primary-fg] transition hover:opacity-90 disabled:opacity-50"
      >
        {isPending ? JOB_FORM_SUBMIT_PENDING : JOB_FORM_SUBMIT_CREATE}
      </button>
    </form>
  );
}

function inputClass(hasError: boolean) {
  return cn(
    "w-full rounded-lg border bg-[--surface] px-3 py-2 text-sm text-[--fg] placeholder:text-[--muted] focus:outline-none focus:ring-2 focus:ring-[--primary]/30",
    hasError ? "border-red-400" : "border-[--border]",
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
      <label className="text-sm font-medium text-[--fg]">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
