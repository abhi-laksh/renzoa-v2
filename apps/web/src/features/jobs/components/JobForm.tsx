"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";

interface JobFormProps {
  onSuccess?: (jobId: string) => void;
}

export function JobForm({ onSuccess }: JobFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: standardSchemaResolver(jobFormSchema),
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      if (onSuccess) {
        onSuccess(jobId);
      } else {
        router.push(`/jobs/${jobId}`);
      }
    },
  });

  async function onSubmit(values: JobFormValues) {
    await createJob.mutateAsync({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Job title
        </label>
        <input
          id="title"
          type="text"
          placeholder="e.g. Senior Software Engineer"
          {...register("title")}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:border-neutral-700 dark:bg-neutral-900"
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="company" className="block text-sm font-medium mb-1">
          Company
        </label>
        <input
          id="company"
          type="text"
          placeholder="e.g. Acme Corp"
          {...register("company")}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:border-neutral-700 dark:bg-neutral-900"
        />
        {errors.company && (
          <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="url" className="block text-sm font-medium mb-1">
          Job URL <span className="text-neutral-500">(optional)</span>
        </label>
        <input
          id="url"
          type="url"
          placeholder="https://..."
          {...register("url")}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:border-neutral-700 dark:bg-neutral-900"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="jdText" className="block text-sm font-medium mb-1">
          Job description
        </label>
        <textarea
          id="jdText"
          rows={10}
          placeholder="Paste the full job description here…"
          {...register("jdText")}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/20 dark:border-neutral-700 dark:bg-neutral-900 resize-y"
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>
        )}
      </div>

      {createJob.error && (
        <p className="text-sm text-red-600">{createJob.error.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || createJob.isPending}
        className="w-full rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/85 disabled:opacity-60"
      >
        {createJob.isPending ? "Saving…" : "Save job"}
      </button>
    </form>
  );
}
