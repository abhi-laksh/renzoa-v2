"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";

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
    onSuccess({ jobId }) {
      router.push(`/jobs/${jobId}`);
    },
  });

  const onSubmit = (data: JobFormValues) => {
    createJob.mutate({
      title: data.title,
      company: data.company,
      jdText: data.jdText,
      url: data.url || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
            Job title
          </label>
          <input
            {...register("title")}
            placeholder="Senior Software Engineer"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
            Company
          </label>
          <input
            {...register("company")}
            placeholder="Acme Corp"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
          />
          {errors.company && (
            <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job posting URL{" "}
          <span className="font-normal text-[#2a1a10]/50">(optional)</span>
        </label>
        <input
          {...register("url")}
          placeholder="https://jobs.example.com/sr-swe-1234"
          className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job description
        </label>
        <textarea
          {...register("jdText")}
          rows={14}
          placeholder="Paste the full job description here…"
          className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20 resize-y"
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

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] shadow-md transition hover:translate-y-[-1px] disabled:opacity-60"
          style={{ background: TINT }}
        >
          {createJob.isPending ? "Saving…" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full px-4 py-2.5 text-sm text-[#2a1a10]/60 hover:text-[#2a1a10] transition"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
