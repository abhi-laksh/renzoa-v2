"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { jobFormSchema, type JobFormValues, MAX_JD_BYTES } from "../lib/schema";
import { useCreateJob } from "../hooks/useJobs";

interface JobFormProps {
  onCreated?: (jobId: string) => void;
  onCancel?: () => void;
}

export function JobForm({ onCreated, onCancel }: JobFormProps) {
  const create = useCreateJob();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: { title: "", company: "", jdText: "", url: "" },
  });

  const jdText = watch("jdText") ?? "";
  const jdBytes = new TextEncoder().encode(jdText).byteLength;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await create.mutateAsync({
        title: values.title,
        company: values.company,
        jdText: values.jdText,
        url: values.url,
      });
      onCreated?.(result.jobId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create job";
      const code = (err as { data?: { code?: string } } | null)?.data?.code;
      if (code === "BAD_REQUEST" && /OVERSIZE/i.test(message)) {
        setError("jdText", { message: "Job description exceeds size limit" });
        return;
      }
      if (code === "BAD_REQUEST" && /url/i.test(message)) {
        setError("url", { message: "Invalid URL" });
        return;
      }
      setError("root", { message });
    }
  });

  const pending = isSubmitting || create.isPending;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <Field
        id="job-title"
        label="Title"
        error={errors.title?.message}
        required
      >
        <input
          id="job-title"
          type="text"
          autoComplete="off"
          aria-invalid={Boolean(errors.title)}
          {...register("title")}
          className={inputCls}
          placeholder="e.g. Senior Frontend Engineer"
        />
      </Field>

      <Field
        id="job-company"
        label="Company"
        error={errors.company?.message}
        required
      >
        <input
          id="job-company"
          type="text"
          autoComplete="organization"
          aria-invalid={Boolean(errors.company)}
          {...register("company")}
          className={inputCls}
          placeholder="e.g. Acme Corp"
        />
      </Field>

      <Field
        id="job-url"
        label="Source URL"
        error={errors.url?.message}
        hint="Optional. Link to the original posting."
      >
        <input
          id="job-url"
          type="url"
          inputMode="url"
          autoComplete="url"
          aria-invalid={Boolean(errors.url)}
          {...register("url")}
          className={inputCls}
          placeholder="https://"
        />
      </Field>

      <Field
        id="job-jd"
        label="Job description"
        error={errors.jdText?.message}
        required
        hint={`${(jdBytes / 1024).toFixed(1)} / ${Math.floor(MAX_JD_BYTES / 1024)} KB`}
      >
        <textarea
          id="job-jd"
          rows={10}
          aria-invalid={Boolean(errors.jdText)}
          {...register("jdText")}
          className={`${inputCls} resize-y font-mono text-[13px] leading-relaxed`}
          placeholder="Paste the full job description here…"
        />
      </Field>

      {errors.root?.message ? (
        <p role="alert" className="text-sm text-red-600">
          {errors.root.message}
        </p>
      ) : null}

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] cursor-pointer rounded-md border border-[var(--border)] bg-white px-4 text-sm font-medium text-[var(--fg)] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            Cancel
          </button>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="min-h-[44px] cursor-pointer rounded-md bg-[var(--cta)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta)] focus-visible:ring-offset-2"
        >
          {pending ? "Creating…" : "Create job"}
        </button>
      </div>
    </form>
  );
}

const inputCls =
  "w-full min-h-[44px] rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm text-[var(--fg)] placeholder:text-slate-400 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-200";

function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--fg)]">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
