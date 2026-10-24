"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import {
  coverLetterPromptSchema,
  TONES,
  type CoverLetterPromptValues,
} from "../lib/cover-letter-prompt.schema";
import { cn } from "@/lib/utils";

export function CoverLetterGenerateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledJobId = searchParams.get("jobId") ?? "";

  const generateMut = trpc.tailor.coverLetter.useMutation({
    onSuccess(data) {
      router.push(`/cover-letters/${data.coverLetterId}`);
    },
  });

  const { data: jobsData, isLoading: jobsLoading } = trpc.jobs.list.useQuery({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CoverLetterPromptValues>({
    resolver: zodResolver(coverLetterPromptSchema),
    defaultValues: {
      resumeId: "",
      jobId: prefilledJobId,
      tone: "professional",
    },
  });

  const onSubmit = (values: CoverLetterPromptValues) => {
    generateMut.mutate(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Resume ID <span className="text-red-500">*</span>
        </label>
        <input
          {...register("resumeId")}
          placeholder="Enter your resume ID"
          className={cn(
            "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500",
            errors.resumeId ? "border-red-400" : "border-neutral-300",
          )}
        />
        {errors.resumeId && (
          <p className="mt-1 text-xs text-red-500">{errors.resumeId.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Job <span className="text-red-500">*</span>
        </label>
        {jobsLoading ? (
          <div className="h-10 animate-pulse rounded-lg bg-neutral-100" />
        ) : (
          <select
            {...register("jobId")}
            className={cn(
              "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white",
              errors.jobId ? "border-red-400" : "border-neutral-300",
            )}
          >
            <option value="">Select a saved job…</option>
            {(jobsData?.items ?? []).map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} — {job.company}
              </option>
            ))}
          </select>
        )}
        {errors.jobId && (
          <p className="mt-1 text-xs text-red-500">{errors.jobId.message}</p>
        )}
        {!jobsLoading && (jobsData?.items ?? []).length === 0 && (
          <p className="mt-1 text-xs text-neutral-500">
            No saved jobs.{" "}
            <a href="/jobs/new" className="text-amber-600 hover:underline">
              Save a job first →
            </a>
          </p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Tone
        </label>
        <select
          {...register("tone")}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-white"
        >
          {TONES.map((t) => (
            <option key={t} value={t} className="capitalize">
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {generateMut.error && (
        <p className="text-sm text-red-500">
          {generateMut.error.message || "Generation failed. Please try again."}
        </p>
      )}

      <button
        type="submit"
        disabled={generateMut.isPending}
        className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
      >
        {generateMut.isPending ? "Generating…" : "Generate cover letter"}
      </button>
    </form>
  );
}
