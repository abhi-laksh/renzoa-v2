"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { createJobSchema, type CreateJobValues } from "../lib/job.schema";
import { cn } from "@/lib/utils";

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateJobValues>({
    resolver: zodResolver(createJobSchema),
  });

  const createMut = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${jobId}`);
    },
  });

  const onSubmit = (values: CreateJobValues) => {
    createMut.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Job title" error={errors.title?.message}>
          <input
            {...register("title")}
            placeholder="Senior Software Engineer"
            className={inputCls(!!errors.title)}
          />
        </Field>
        <Field label="Company" error={errors.company?.message}>
          <input
            {...register("company")}
            placeholder="Acme Corp"
            className={inputCls(!!errors.company)}
          />
        </Field>
      </div>

      <Field label="Job posting URL (optional)" error={errors.url?.message}>
        <input
          {...register("url")}
          type="url"
          placeholder="https://careers.example.com/jobs/123"
          className={inputCls(!!errors.url)}
        />
      </Field>

      <Field label="Job description" error={errors.jdText?.message}>
        <textarea
          {...register("jdText")}
          rows={14}
          placeholder="Paste the full job description here…"
          className={cn(inputCls(!!errors.jdText), "resize-y")}
        />
      </Field>

      {createMut.error && (
        <p className="text-sm text-red-600">{createMut.error.message}</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createMut.isPending}
          className={cn(
            "rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg",
            "transition hover:opacity-90 disabled:opacity-50",
          )}
        >
          {createMut.isPending ? "Saving…" : "Save job"}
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
    "placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30",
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
