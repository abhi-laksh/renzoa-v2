"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";
import { TINT } from "@/components/site/theme";

interface JobFormProps {
  defaultValues?: Partial<JobFormValues>;
  jobId?: string;
}

export function JobForm({ defaultValues, jobId }: JobFormProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: defaultValues ?? { title: "", company: "", jdText: "", url: "" },
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId: id }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${id}`);
    },
  });

  const isEdit = !!jobId;

  async function onSubmit(values: JobFormValues) {
    const payload = {
      ...values,
      url: values.url || undefined,
    };
    if (!isEdit) {
      createJob.mutate(payload);
    }
  }

  const error = createJob.error?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-[#2a1a10]" htmlFor="title">
            Job title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            {...register("title")}
            placeholder="Senior Frontend Engineer"
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825] focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a1a10]" htmlFor="company">
            Company <span className="text-red-500">*</span>
          </label>
          <input
            id="company"
            {...register("company")}
            placeholder="Stripe"
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825] focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
          />
          {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2a1a10]" htmlFor="url">
          Job URL <span className="text-[#2a1a10]/40 text-xs font-normal">(optional)</span>
        </label>
        <input
          id="url"
          type="url"
          {...register("url")}
          placeholder="https://stripe.com/jobs/123"
          className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825] focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
        />
        {errors.url && <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2a1a10]" htmlFor="jdText">
          Job description <span className="text-red-500">*</span>
        </label>
        <p className="mt-0.5 text-xs text-[#2a1a10]/55">Paste the full job description. The more detail, the better the tailoring.</p>
        <textarea
          id="jdText"
          {...register("jdText")}
          rows={14}
          placeholder="Paste the job description here…"
          className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825] focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20 resize-y"
        />
        {errors.jdText && <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-60"
          style={{ background: TINT }}
        >
          {createJob.isPending ? "Saving…" : isEdit ? "Save changes" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[#d9c9ad] px-6 py-2.5 text-sm text-[#2a1a10]/70 transition hover:border-[#2a1a10]/40 hover:text-[#2a1a10]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
