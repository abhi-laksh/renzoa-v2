"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useJobs, useResumes, useTailor } from "../hooks/useCoverLetters";

// Tones must mirror apps/api/src/features/cover-letter/schema.ts TONES.
const TONES = ["professional", "concise", "enthusiastic"] as const;
type Tone = (typeof TONES)[number];

// Each tone maps 1:1 to a strategy (see strategies/index.ts), so the strategy
// selector is presented but locked to the tone choice. If new strategies are
// added in future they'd live as a second pill set.
const STRATEGIES_FOR_TONE: Record<Tone, string[]> = {
  professional: ["professional"],
  concise: ["concise"],
  enthusiastic: ["enthusiastic"],
};

const formSchema = z.object({
  resumeId: z.string().min(1, "Pick a resume"),
  jobId: z.string().min(1, "Pick a job"),
  tone: z.enum(TONES),
});

type FormValues = z.infer<typeof formSchema>;

export type TailorFormProps = {
  onSuccess?: (coverLetterId: string) => void;
};

const pillBase =
  "min-h-[44px] cursor-pointer rounded-md border px-4 text-sm font-medium capitalize transition-colors focus-visible:outline-none";

export function TailorForm({ onSuccess }: TailorFormProps) {
  const jobs = useJobs();
  const resumes = useResumes();
  const tailor = useTailor();
  const [generatedBody, setGeneratedBody] = useState<string | null>(null);
  const [generatedId, setGeneratedId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { tone: "professional", resumeId: "", jobId: "" },
  });

  const tone = watch("tone");

  const onSubmit = handleSubmit(async (values) => {
    setGeneratedBody(null);
    setGeneratedId(null);
    try {
      const res = await tailor.mutateAsync(values);
      setGeneratedBody(res.body);
      setGeneratedId(res.coverLetterId);
      onSuccess?.(res.coverLetterId);
    } catch {
      // surface via tailor.error below
    }
  });

  const resumeOptions = resumes.data ?? [];
  const jobOptions = jobs.data?.items ?? [];

  const tailorError = tailor.error;
  const errorCode = tailorError?.data?.code;
  const errorMessage = tailorError?.message;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {/* Resume */}
      <div className="flex flex-col gap-2">
        <label htmlFor="resumeId" className="text-sm font-medium text-fg">
          Resume
        </label>
        {resumeOptions.length === 0 ? (
          <div className="rounded-md border border-dashed border-border bg-bg p-3 text-sm text-muted">
            No resumes available yet.{" "}
            <Link
              href="/uploads"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              Upload one first
            </Link>
            .
          </div>
        ) : (
          <select
            id="resumeId"
            {...register("resumeId")}
            className="min-h-[44px] cursor-pointer rounded-md border border-border bg-surface px-3 text-sm text-fg focus-visible:border-primary focus-visible:outline-none"
          >
            <option value="">Select a resume</option>
            {resumeOptions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        )}
        {errors.resumeId && (
          <p className="text-xs text-rose-600">{errors.resumeId.message}</p>
        )}
      </div>

      {/* Job */}
      <div className="flex flex-col gap-2">
        <label htmlFor="jobId" className="text-sm font-medium text-fg">
          Job
        </label>
        {jobs.isLoading ? (
          <div className="h-11 animate-pulse rounded-md border border-border bg-surface" />
        ) : jobOptions.length === 0 ? (
          <div className="rounded-md border border-dashed border-border bg-bg p-3 text-sm text-muted">
            No jobs yet.{" "}
            <Link
              href="/jobs"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              Create a job
            </Link>{" "}
            with a JD first.
          </div>
        ) : (
          <select
            id="jobId"
            {...register("jobId")}
            className="min-h-[44px] cursor-pointer rounded-md border border-border bg-surface px-3 text-sm text-fg focus-visible:border-primary focus-visible:outline-none"
          >
            <option value="">Select a job</option>
            {jobOptions.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} — {j.company}
              </option>
            ))}
          </select>
        )}
        {errors.jobId && <p className="text-xs text-rose-600">{errors.jobId.message}</p>}
      </div>

      {/* Tone pills */}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium text-fg">Tone</legend>
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => {
            const active = tone === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setValue("tone", t, { shouldValidate: true })}
                aria-pressed={active}
                className={`${pillBase} ${
                  active
                    ? "border-primary bg-primary text-primary-fg"
                    : "border-border bg-surface text-fg hover:text-primary"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Strategy pills — currently 1:1 with tone */}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium text-fg">Strategy</legend>
        <div className="flex flex-wrap gap-2">
          {STRATEGIES_FOR_TONE[tone].map((s) => (
            <span
              key={s}
              className={`${pillBase} pointer-events-none border-primary bg-primary text-primary-fg`}
            >
              {s}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted">Strategy auto-matches the tone for now.</p>
      </fieldset>

      {/* Error surface */}
      {tailorError && (
        <div
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
        >
          {errorCode === "NOT_FOUND" && (
            <p>
              Could not find the selected resume or job. Make sure both still
              exist — try <Link href="/uploads" className="underline">uploading a resume</Link>{" "}
              or <Link href="/jobs" className="underline">creating a job</Link>.
            </p>
          )}
          {errorCode === "BAD_REQUEST" && <p>{errorMessage}</p>}
          {errorCode !== "NOT_FOUND" && errorCode !== "BAD_REQUEST" && (
            <div className="flex flex-col gap-2">
              <p>Generation failed: {errorMessage ?? "AI service unavailable."}</p>
              <button
                type="submit"
                className="inline-flex h-9 w-fit cursor-pointer items-center justify-center rounded-md border border-rose-300 bg-white px-3 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={tailor.isPending}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-cta px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {tailor.isPending ? "Generating…" : "Generate cover letter"}
      </button>

      {/* Generation output */}
      <div aria-live="polite" className="flex flex-col gap-2">
        {tailor.isPending && (
          <p className="text-sm text-muted">
            Generating… this can take a few seconds while we tailor your letter.
          </p>
        )}
        {generatedBody && (
          <div className="flex flex-col gap-2">
            <label htmlFor="generated" className="text-sm font-medium text-fg">
              Generated draft
            </label>
            <textarea
              id="generated"
              readOnly
              value={generatedBody}
              rows={12}
              className="w-full resize-y rounded-md border border-border bg-surface p-3 text-sm leading-relaxed text-fg focus-visible:border-primary focus-visible:outline-none"
            />
            {generatedId && (
              <Link
                href={`/cover-letters/${generatedId}`}
                className="inline-flex min-h-[44px] w-fit cursor-pointer items-center justify-center rounded-md border border-primary bg-surface px-4 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-fg"
              >
                Open in editor
              </Link>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
