"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { cn } from "@/lib/utils";

const DEFAULT_MAX_JD_BYTES = 32 * 1024;
const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

const schema = z.object({
  title: z.string().min(1, "Job title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z
    .string()
    .min(1, "Job description is required")
    .refine((s) => utf8ByteLength(s) <= DEFAULT_MAX_JD_BYTES, {
      message: "Job description is too long (max 32 KB)",
    }),
  url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

export function JobForm() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const mutation = trpc.jobs.create.useMutation({
    onSuccess(data) {
      router.push(`/jobs/${data.jobId}`);
    },
  });

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  };

  const inputCls = "w-full rounded-xl border border-[#2a1a10]/15 bg-white/60 px-4 py-3 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/35 focus:border-[#5a3825]/40 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/10 transition";
  const labelCls = "mb-1.5 block text-xs font-semibold text-[#2a1a10]/60 uppercase tracking-wide";
  const errorCls = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Job Title *</label>
          <input {...register("title")} placeholder="e.g. Senior Engineer" className={inputCls} />
          {errors.title && <p className={errorCls}>{errors.title.message}</p>}
        </div>
        <div>
          <label className={labelCls}>Company *</label>
          <input {...register("company")} placeholder="e.g. Acme Corp" className={inputCls} />
          {errors.company && <p className={errorCls}>{errors.company.message}</p>}
        </div>
      </div>

      <div>
        <label className={labelCls}>Job URL (optional)</label>
        <input {...register("url")} type="url" placeholder="https://jobs.example.com/..." className={inputCls} />
        {errors.url && <p className={errorCls}>{errors.url.message}</p>}
      </div>

      <div>
        <label className={labelCls}>Job Description *</label>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder="Paste the full job description here…"
          className={cn(inputCls, "resize-y")}
        />
        {errors.jdText && <p className={errorCls}>{errors.jdText.message}</p>}
      </div>

      {mutation.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {mutation.error.message}
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[#2a1a10]/15 px-5 py-2 text-sm text-[#2a1a10]/70 hover:border-[#2a1a10]/30 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || mutation.isPending}
          className="rounded-full px-6 py-2 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
          style={{ background: TINT }}
        >
          {mutation.isPending ? "Saving…" : "Save job"}
        </button>
      </div>
    </form>
  );
}
