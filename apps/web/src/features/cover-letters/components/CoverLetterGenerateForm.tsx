"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import {
  coverLetterPromptSchema,
  type CoverLetterPromptValues,
  TONES,
} from "../lib/cover-letter-prompt.schema";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 transition";
const labelClass = "block text-sm font-medium text-[var(--fg)] mb-1";
const errorClass = "mt-1 text-xs text-red-600";

export function CoverLetterGenerateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const utils = trpc.useUtils();

  const { data: jobs, isLoading: jobsLoading } = trpc.jobs.list.useQuery({ limit: 100 });

  const defaultJobId = searchParams.get("jobId") ?? "";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CoverLetterPromptValues>({
    resolver: standardSchemaResolver(coverLetterPromptSchema),
    defaultValues: {
      tone: "professional",
      jobId: defaultJobId,
    },
  });

  const generate = trpc.tailor.coverLetter.useMutation({
    onSuccess({ coverLetterId }) {
      utils.coverLetter.list.invalidate();
      router.push(`/cover-letters/${coverLetterId}`);
    },
  });

  async function onSubmit(values: CoverLetterPromptValues) {
    await generate.mutateAsync(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label htmlFor="resumeId" className={labelClass}>
          Resume ID
        </label>
        <input
          id="resumeId"
          {...register("resumeId")}
          className={inputClass}
          placeholder="Paste your resume ID from /resumes"
        />
        {errors.resumeId && <p className={errorClass}>{errors.resumeId.message}</p>}
        <p className="mt-1 text-xs text-[var(--muted)]">
          You can find this in your resume URL: <code>/resumes/&lt;id&gt;</code>
        </p>
      </div>

      <div>
        <label htmlFor="jobId" className={labelClass}>
          Job
        </label>
        {jobsLoading ? (
          <div className="h-10 animate-pulse rounded-lg bg-[var(--border)]" />
        ) : (
          <select id="jobId" {...register("jobId")} className={inputClass}>
            <option value="">Select a job…</option>
            {jobs?.items.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} — {j.company}
              </option>
            ))}
          </select>
        )}
        {errors.jobId && <p className={errorClass}>{errors.jobId.message}</p>}
      </div>

      <div>
        <label htmlFor="tone" className={labelClass}>
          Tone
        </label>
        <select id="tone" {...register("tone")} className={inputClass}>
          {TONES.map((t) => (
            <option key={t} value={t} className="capitalize">
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </option>
          ))}
        </select>
        {errors.tone && <p className={errorClass}>{errors.tone.message}</p>}
      </div>

      {generate.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          {generate.error.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={generate.isPending}
          className="rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
        >
          {generate.isPending ? "Generating…" : "Generate cover letter"}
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
