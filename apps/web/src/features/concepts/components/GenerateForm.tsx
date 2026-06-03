"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { useGenerate } from "../hooks/useConcepts";

const STRATEGIES = [
  {
    value: "taxonomy-grounded" as const,
    label: "Taxonomy grounded",
    description: "Anchors topics to a curated skill taxonomy. Higher precision.",
  },
];

const formSchema = z.object({
  resumeId: z.string().min(1, "Resume is required"),
  jobId: z.string().min(1, "Job is required"),
  strategy: z.enum(["taxonomy-grounded"]),
});

type FormValues = z.infer<typeof formSchema>;

export interface GenerateFormProps {
  defaultResumeId?: string;
  defaultJobId?: string;
  onGenerated?: (result: { topicSetId: string; topics: string[] }) => void;
}

export function GenerateForm({
  defaultResumeId,
  defaultJobId,
  onGenerated,
}: GenerateFormProps) {
  const router = useRouter();
  const resumeFieldId = useId();
  const jobFieldId = useId();
  const liveRegionId = useId();

  const jobsQuery = trpc.jobs.list.useQuery({ limit: 50 });
  const generate = useGenerate();

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      resumeId: defaultResumeId ?? "",
      jobId: defaultJobId ?? "",
      strategy: "taxonomy-grounded",
    },
  });

  const strategy = watch("strategy");

  const busy = isSubmitting || generate.isPending;

  const jobs = useMemo(() => jobsQuery.data?.items ?? [], [jobsQuery.data]);

  useEffect(() => {
    if (!defaultJobId && jobs.length > 0) {
      setValue("jobId", jobs[0].id);
    }
  }, [defaultJobId, jobs, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const result = await generate.mutateAsync(values);
      if (onGenerated) {
        onGenerated(result);
      } else {
        // Pass topics via sessionStorage so the detail page can render
        // immediately without an extra round-trip (no concepts.get exists).
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(
            `concepts:topics:${result.topicSetId}`,
            JSON.stringify(result.topics),
          );
        }
        router.push(`/concepts/${result.topicSetId}`);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to generate topics";
      setServerError(message);
    }
  });

  const ariaLive = busy
    ? "Generating concept topics. This can take 30 seconds or more."
    : serverError
      ? `Error: ${serverError}`
      : generate.isSuccess
        ? `Generated ${generate.data?.topics.length ?? 0} topics.`
        : "";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-2">
        <label
          htmlFor={resumeFieldId}
          className="text-sm font-semibold text-[#1E1B4B]"
        >
          Resume
        </label>
        <input
          id={resumeFieldId}
          type="text"
          placeholder="Resume ID (e.g. res_abc123)"
          autoComplete="off"
          aria-invalid={errors.resumeId ? "true" : "false"}
          {...register("resumeId")}
          className="min-h-[44px] rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-base text-[#1E1B4B] transition-colors duration-200 placeholder:text-[#94A3B8] focus:border-[#6366F1] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30"
        />
        <p className="text-xs text-[#64748B]">
          Paste a resume id. A resume picker ships with the resumes feature.
        </p>
        {errors.resumeId && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {errors.resumeId.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor={jobFieldId}
          className="text-sm font-semibold text-[#1E1B4B]"
        >
          Job
        </label>
        <select
          id={jobFieldId}
          aria-invalid={errors.jobId ? "true" : "false"}
          disabled={jobsQuery.isLoading || jobs.length === 0}
          {...register("jobId")}
          className="min-h-[44px] cursor-pointer rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-base text-[#1E1B4B] transition-colors duration-200 focus:border-[#6366F1] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {jobsQuery.isLoading && <option value="">Loading jobs…</option>}
          {!jobsQuery.isLoading && jobs.length === 0 && (
            <option value="">No jobs available. Add a job first.</option>
          )}
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} — {job.company}
            </option>
          ))}
        </select>
        {errors.jobId && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {errors.jobId.message}
          </p>
        )}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-[#1E1B4B]">
          Strategy
        </legend>
        <div className="flex flex-wrap gap-2">
          {STRATEGIES.map((opt) => {
            const active = strategy === opt.value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => setValue("strategy", opt.value)}
                aria-pressed={active}
                className={[
                  "inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-200",
                  "focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30",
                  active
                    ? "border-[#6366F1] bg-[#6366F1] text-white"
                    : "border-[#C7D2FE] bg-white text-[#1E1B4B] hover:bg-[#EEF2FF]",
                ].join(" ")}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#64748B]">
          {STRATEGIES.find((s) => s.value === strategy)?.description}
        </p>
      </fieldset>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 self-start rounded-lg bg-[#10B981] px-6 py-3 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-90 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#10B981]/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />
        ) : (
          <Sparkles className="h-4 w-4" aria-hidden />
        )}
        {busy ? "Generating…" : "Generate topics"}
      </button>

      {busy && (
        <p className="text-sm text-[#64748B]">
          This can take 30 seconds or more. Keep this tab open.
        </p>
      )}

      <div id={liveRegionId} aria-live="polite" aria-atomic="true" className="sr-only">
        {ariaLive}
      </div>
    </form>
  );
}
