"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { cn } from "@/lib/utils";

const schema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .max(32000, "Job description is too long (max 32 KB)"),
  url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export function JobFormClient() {
  const router = useRouter();
  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      router.push(`/jobs/${jobId}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  function onSubmit(data: FormData) {
    createJob.mutate({
      title: data.title,
      company: data.company,
      jdText: data.jdText,
      url: data.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="title">
            Job title
          </label>
          <input
            id="title"
            type="text"
            placeholder="Senior Frontend Engineer"
            {...register("title")}
            className={cn(
              "w-full rounded-xl border bg-white/70 px-4 py-2.5 text-sm outline-none transition focus:ring-2",
              errors.title
                ? "border-red-300 focus:ring-red-200"
                : "border-[#2a1a10]/15 focus:ring-[#5a3825]/20",
            )}
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="company">
            Company
          </label>
          <input
            id="company"
            type="text"
            placeholder="Stripe"
            {...register("company")}
            className={cn(
              "w-full rounded-xl border bg-white/70 px-4 py-2.5 text-sm outline-none transition focus:ring-2",
              errors.company
                ? "border-red-300 focus:ring-red-200"
                : "border-[#2a1a10]/15 focus:ring-[#5a3825]/20",
            )}
          />
          {errors.company && (
            <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="url">
          Job URL{" "}
          <span className="font-normal text-[#2a1a10]/50">(optional)</span>
        </label>
        <input
          id="url"
          type="url"
          placeholder="https://stripe.com/jobs/..."
          {...register("url")}
          className={cn(
            "w-full rounded-xl border bg-white/70 px-4 py-2.5 text-sm outline-none transition focus:ring-2",
            errors.url
              ? "border-red-300 focus:ring-red-200"
              : "border-[#2a1a10]/15 focus:ring-[#5a3825]/20",
          )}
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="jdText">
          Job description
        </label>
        <textarea
          id="jdText"
          rows={14}
          placeholder="Paste the full job description here…"
          {...register("jdText")}
          className={cn(
            "w-full resize-y rounded-xl border bg-white/70 px-4 py-3 text-sm outline-none transition focus:ring-2",
            errors.jdText
              ? "border-red-300 focus:ring-red-200"
              : "border-[#2a1a10]/15 focus:ring-[#5a3825]/20",
          )}
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>
        )}
      </div>

      {createJob.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {createJob.error.message}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || createJob.isPending}
        className="w-full rounded-full py-3 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px] disabled:cursor-not-allowed disabled:opacity-60"
        style={{ background: TINT }}
      >
        {createJob.isPending ? "Saving…" : "Save job"}
      </button>
    </form>
  );
}
