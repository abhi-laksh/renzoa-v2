"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { coverLetterPromptSchema, type CoverLetterPromptValues, TONES } from "../lib/cover-letter-prompt.schema";
import { CL_LABELS, TONE_LABELS } from "../constants";

const inputCls =
  "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]";
const labelCls = "block text-sm font-medium mb-1";
const errorCls = "mt-1 text-xs text-red-600";

export function GenerateCoverLetterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedJobId = searchParams.get("jobId") ?? "";

  const { data: jobs } = trpc.jobs.list.useQuery({ limit: 100 });
  const { data: resumes } = trpc.resumes.list.useQuery();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CoverLetterPromptValues>({
    resolver: zodResolver(coverLetterPromptSchema),
    defaultValues: {
      tone: "professional",
      jobId: preselectedJobId,
    },
  });

  const generate = trpc.tailor.coverLetter.useMutation({
    onSuccess: ({ coverLetterId }) => {
      router.push(`/cover-letters/${coverLetterId}`);
    },
  });

  const onSubmit = async (values: CoverLetterPromptValues) => {
    await generate.mutateAsync(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Resume */}
      <div>
        <label className={labelCls} htmlFor="resumeId">
          {CL_LABELS.resumeLabel}
        </label>
        <select
          id="resumeId"
          {...register("resumeId")}
          className={inputCls}
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          <option value="">Select a resume…</option>
          {(resumes ?? []).map((r) => (
            <option key={r.id} value={r.id}>
              Resume — {new Date(r.createdAt).toLocaleDateString()}{" "}
              {r.parseStatus ? `(${r.parseStatus})` : ""}
            </option>
          ))}
        </select>
        {errors.resumeId && <p className={errorCls}>{errors.resumeId.message}</p>}
      </div>

      {/* Job */}
      <div>
        <label className={labelCls} htmlFor="jobId">
          {CL_LABELS.jobLabel}
        </label>
        <select
          id="jobId"
          {...register("jobId")}
          className={inputCls}
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          <option value="">Select a job…</option>
          {(jobs?.items ?? []).map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.company}
            </option>
          ))}
        </select>
        {errors.jobId && <p className={errorCls}>{errors.jobId.message}</p>}
      </div>

      {/* Tone */}
      <div>
        <label className={labelCls} htmlFor="tone">
          {CL_LABELS.toneLabel}
        </label>
        <select
          id="tone"
          {...register("tone")}
          className={inputCls}
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          {TONES.map((t) => (
            <option key={t} value={t}>
              {TONE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {generate.error && (
        <p className={errorCls}>{generate.error.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || generate.isPending}
        className="rounded-lg px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50"
        style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
      >
        {isSubmitting || generate.isPending ? CL_LABELS.generating : CL_LABELS.generate}
      </button>
    </form>
  );
}
