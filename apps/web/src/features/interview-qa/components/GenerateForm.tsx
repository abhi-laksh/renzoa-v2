"use client";

import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";
import { useGenerate } from "../hooks/useInterviewQa";
import { QA_STRATEGIES, type QaStrategy } from "../constants";

const formSchema = z.object({
  resumeId: z.string().min(1, "Resume id is required"),
  jobId: z.string().min(1, "Choose a job"),
  strategy: z.enum(["behavioural", "technical", "system-design"]),
  count: z.coerce.number().int().min(1).max(50).optional(),
});

type FormValues = z.input<typeof formSchema>;

export interface GenerateFormProps {
  onGenerated?: (qaSetId: string) => void;
  defaultResumeId?: string;
  defaultJobId?: string;
}

export function GenerateForm({
  onGenerated,
  defaultResumeId,
  defaultJobId,
}: GenerateFormProps) {
  const generate = useGenerate();
  const jobsQuery = trpc.jobs.list.useQuery({ limit: 50 });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      resumeId: defaultResumeId ?? "",
      jobId: defaultJobId ?? "",
      strategy: "behavioural",
      count: 10,
    },
  });

  const strategyValue = useWatch({ control, name: "strategy" });

  const onSubmit = handleSubmit(async (values) => {
    const result = await generate.mutateAsync({
      resumeId: values.resumeId,
      jobId: values.jobId,
      strategy: values.strategy,
      count: values.count ? Number(values.count) : undefined,
    });
    onGenerated?.(result.qaSetId);
  });

  const isPending = generate.isPending;
  const errorMsg =
    generate.error?.message && !isPending ? generate.error.message : null;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label
          htmlFor="resumeId"
          className="text-sm font-medium text-fg"
        >
          Resume
        </label>
        <input
          id="resumeId"
          type="text"
          autoComplete="off"
          placeholder="Paste a resume id"
          aria-invalid={Boolean(errors.resumeId)}
          aria-describedby={errors.resumeId ? "resumeId-error" : undefined}
          className="min-h-11 rounded-md border border-border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition-colors duration-150 ease-out focus:border-primary"
          {...register("resumeId")}
        />
        {errors.resumeId ? (
          <p id="resumeId-error" className="text-xs text-red-600">
            {errors.resumeId.message}
          </p>
        ) : (
          <p className="text-xs text-muted">
            Use the resume id from your tailored resume detail.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="jobId" className="text-sm font-medium text-fg">
          Job
        </label>
        <select
          id="jobId"
          aria-invalid={Boolean(errors.jobId)}
          aria-describedby={errors.jobId ? "jobId-error" : undefined}
          disabled={jobsQuery.isLoading}
          className="min-h-11 rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-fg outline-none transition-colors duration-150 ease-out focus:border-primary cursor-pointer disabled:cursor-wait"
          {...register("jobId")}
        >
          <option value="">
            {jobsQuery.isLoading ? "Loading jobs..." : "Select a job"}
          </option>
          {jobsQuery.data?.items.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} - {job.company}
            </option>
          ))}
        </select>
        {errors.jobId && (
          <p id="jobId-error" className="text-xs text-red-600">
            {errors.jobId.message}
          </p>
        )}
        {jobsQuery.data && jobsQuery.data.items.length === 0 && (
          <p className="text-xs text-muted">
            No jobs yet. Create one from the Jobs tab first.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-fg">Strategy</span>
        <Controller
          control={control}
          name="strategy"
          render={({ field }) => (
            <div
              role="radiogroup"
              aria-label="Question strategy"
              className="flex flex-wrap gap-2"
            >
              {QA_STRATEGIES.map((option) => {
                const active = field.value === option.value;
                return (
                  <button
                    type="button"
                    key={option.value}
                    role="radio"
                    aria-checked={active}
                    onClick={() => field.onChange(option.value as QaStrategy)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium",
                      "transition-colors duration-150 ease-out cursor-pointer",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                      active
                        ? "border-primary bg-primary text-primary-fg"
                        : "border-border bg-surface text-fg hover:border-primary/40 hover:text-primary",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        />
        <p className="text-xs text-muted">
          {QA_STRATEGIES.find((s) => s.value === strategyValue)?.description}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="count" className="text-sm font-medium text-fg">
          Number of questions
        </label>
        <input
          id="count"
          type="number"
          min={1}
          max={50}
          className="min-h-11 w-32 rounded-md border border-border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition-colors duration-150 ease-out focus:border-primary"
          {...register("count")}
        />
      </div>

      <div aria-live="polite" className="min-h-5 text-sm">
        {isPending && (
          <span className="inline-flex items-center gap-2 text-muted">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent"
            />
            Generating questions... can take 30s
          </span>
        )}
        {errorMsg && <span className="text-red-600">{errorMsg}</span>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-cta px-5 py-2.5 text-sm font-semibold text-white",
          "transition-opacity duration-150 ease-out cursor-pointer",
          "hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        )}
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {isPending ? "Generating..." : "Generate Q&A"}
      </button>
    </form>
  );
}
