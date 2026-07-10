"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { TINT } from "@/components/site/theme";

export function JobForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(jobFormSchema as any),
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      router.push(`/jobs/${jobId}`);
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
            Job title
          </label>
          <input
            {...register("title")}
            placeholder="Software Engineer"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 focus:border-[#5a3825]/40 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/15"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
            Company
          </label>
          <input
            {...register("company")}
            placeholder="Acme Corp"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 focus:border-[#5a3825]/40 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/15"
          />
          {errors.company && (
            <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>
          )}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
          Job posting URL (optional)
        </label>
        <input
          {...register("url")}
          placeholder="https://jobs.example.com/..."
          className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 focus:border-[#5a3825]/40 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/15"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
          Job description
        </label>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder="Paste the full job description here…"
          className="w-full resize-y rounded-xl border border-[#2a1a10]/15 bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 focus:border-[#5a3825]/40 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/15"
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>
        )}
      </div>
      {createJob.error && (
        <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {createJob.error.message}
        </p>
      )}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-50"
          style={{ background: TINT }}
        >
          {createJob.isPending ? "Saving…" : "Save job"}
        </button>
      </div>
    </form>
  );
}
