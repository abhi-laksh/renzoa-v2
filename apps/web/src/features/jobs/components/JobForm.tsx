"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";
import { createJobFormSchema, type CreateJobFormValues, DEFAULT_MAX_JD_BYTES } from "../lib/job.schema";

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<CreateJobFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createJobFormSchema as any),
    defaultValues: { title: "", company: "", jdText: "", url: "" },
  });

  const createMutation = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${jobId}`);
    },
    onError(err) {
      setError("root", { message: err.message });
    },
  });

  function onSubmit(values: CreateJobFormValues) {
    createMutation.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Job title" error={errors.title?.message}>
          <input
            {...register("title")}
            placeholder="e.g. Senior Software Engineer"
            className={inputCls(!!errors.title)}
          />
        </Field>

        <Field label="Company" error={errors.company?.message}>
          <input
            {...register("company")}
            placeholder="e.g. Acme Corp"
            className={inputCls(!!errors.company)}
          />
        </Field>
      </div>

      <Field label="Job posting URL (optional)" error={errors.url?.message}>
        <input
          {...register("url")}
          type="url"
          placeholder="https://jobs.example.com/…"
          className={inputCls(!!errors.url)}
        />
      </Field>

      <Field
        label="Job description"
        error={errors.jdText?.message}
        hint={`Paste the full JD. Max ${DEFAULT_MAX_JD_BYTES / 1024} KB.`}
      >
        <textarea
          {...register("jdText")}
          rows={14}
          placeholder="Paste the full job description here…"
          className={`${inputCls(!!errors.jdText)} resize-y`}
        />
      </Field>

      {errors.root && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.root.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createMutation.isPending}
          className="rounded-full bg-[var(--primary)] px-6 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
        >
          {createMutation.isPending ? "Saving…" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[var(--border)] px-6 py-2 text-sm text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--fg)]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function inputCls(hasError: boolean) {
  return [
    "w-full rounded-lg border bg-[var(--surface)] px-3 py-2 text-sm text-[var(--fg)] outline-none transition",
    "placeholder:text-[var(--muted)]",
    "focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20",
    hasError ? "border-red-400" : "border-[var(--border)]",
  ].join(" ");
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, error, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-[var(--fg)]">{label}</label>
      {hint && <p className="text-xs text-[var(--muted)]">{hint}</p>}
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
