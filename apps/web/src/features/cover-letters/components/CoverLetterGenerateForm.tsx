"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { coverLetterPromptSchema, TONES, type CoverLetterPromptValues } from "../lib/cover-letter-prompt.schema";
import { cn } from "@/lib/utils";

export function CoverLetterGenerateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultJobId = searchParams.get("jobId") ?? "";
  const utils = trpc.useUtils();

  const { data: resumes, isLoading: resumesLoading } = trpc.resume.list.useQuery();
  const { data: jobs, isLoading: jobsLoading } = trpc.jobs.list.useQuery({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CoverLetterPromptValues>({
    resolver: zodResolver(coverLetterPromptSchema),
    defaultValues: { tone: "professional", jobId: defaultJobId },
  });

  const generateMut = trpc.tailor.coverLetter.useMutation({
    onSuccess({ coverLetterId }) {
      utils.coverLetter.list.invalidate();
      router.push(`/cover-letters/${coverLetterId}`);
    },
  });

  const onSubmit = (values: CoverLetterPromptValues) => {
    generateMut.mutate(values);
  };

  const isLoading = resumesLoading || jobsLoading;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Field label="Resume" error={errors.resumeId?.message}>
        <select {...register("resumeId")} className={inputCls(!!errors.resumeId)}>
          <option value="">Select a resume…</option>
          {resumes?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title ?? `Resume (${new Date(r.createdAt).toLocaleDateString()})`}
            </option>
          ))}
        </select>
        {isLoading && <p className="text-xs text-muted mt-1">Loading resumes…</p>}
      </Field>

      <Field label="Job" error={errors.jobId?.message}>
        <select {...register("jobId")} className={inputCls(!!errors.jobId)}>
          <option value="">Select a job…</option>
          {jobs?.items.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.company}
            </option>
          ))}
        </select>
        {isLoading && <p className="text-xs text-muted mt-1">Loading jobs…</p>}
      </Field>

      <Field label="Tone" error={errors.tone?.message}>
        <select {...register("tone")} className={inputCls(!!errors.tone)}>
          {TONES.map((t) => (
            <option key={t} value={t}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </option>
          ))}
        </select>
      </Field>

      {generateMut.error && (
        <p className="text-sm text-red-600">{generateMut.error.message}</p>
      )}

      {generateMut.isPending && (
        <p className="text-sm text-muted">Generating your cover letter… this may take a moment.</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || generateMut.isPending || isLoading}
          className={cn(
            "rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg",
            "transition hover:opacity-90 disabled:opacity-50",
          )}
        >
          {generateMut.isPending ? "Generating…" : "Generate cover letter"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted transition hover:text-fg"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    "w-full rounded-lg border px-3 py-2 text-sm bg-surface text-fg",
    "focus:outline-none focus:ring-2 focus:ring-primary/30",
    hasError ? "border-red-400" : "border-border",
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
      <label className="text-sm font-medium text-fg">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
