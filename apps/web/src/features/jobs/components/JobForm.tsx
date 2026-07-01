"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { z } from "zod";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { TINT } from "@/components/site/theme";

const schema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  jdText: z.string().min(1, "Job description is required").max(32768),
  url: z.string().max(2048).optional(),
});

type FormData = z.infer<typeof schema>;

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: standardSchemaResolver(schema),
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${jobId}`);
    },
  });

  async function onSubmit(data: FormData) {
    await createJob.mutateAsync({
      title: data.title,
      company: data.company,
      jdText: data.jdText,
      url: data.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job Title <span className="text-red-500">*</span>
        </label>
        <input
          {...register("title")}
          placeholder="e.g. Senior Software Engineer"
          className={cn(
            "w-full rounded-xl border bg-white/70 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#2a1a10]/40 focus:ring-2",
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
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Company <span className="text-red-500">*</span>
        </label>
        <input
          {...register("company")}
          placeholder="e.g. Acme Corp"
          className={cn(
            "w-full rounded-xl border bg-white/70 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#2a1a10]/40 focus:ring-2",
            errors.company
              ? "border-red-300 focus:ring-red-200"
              : "border-[#2a1a10]/15 focus:ring-[#5a3825]/20",
          )}
        />
        {errors.company && (
          <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job URL <span className="text-[#2a1a10]/40">(optional)</span>
        </label>
        <input
          {...register("url")}
          placeholder="https://company.com/jobs/123"
          type="url"
          className={cn(
            "w-full rounded-xl border bg-white/70 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#2a1a10]/40 focus:ring-2",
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
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job Description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder="Paste the full job description here…"
          className={cn(
            "w-full rounded-xl border bg-white/70 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[#2a1a10]/40 focus:ring-2",
            errors.jdText
              ? "border-red-300 focus:ring-red-200"
              : "border-[#2a1a10]/15 focus:ring-[#5a3825]/20",
          )}
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>
        )}
      </div>

      {createJob.isError && (
        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {createJob.error.message}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] shadow-md transition hover:opacity-90 disabled:opacity-50"
          style={{ background: TINT }}
        >
          {createJob.isPending ? "Saving…" : "Save Job"}
        </button>
      </div>
    </form>
  );
}
