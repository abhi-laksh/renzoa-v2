"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";

type JobFormData = {
  title: string;
  company: string;
  jdText: string;
  url?: string;
};

const MAX_JD_BYTES = 32 * 1024;

function bytesOf(s: string) {
  return new TextEncoder().encode(s).byteLength;
}

export default function NewJobPage() {
  const router = useRouter();
  const createJob = trpc.jobs.create.useMutation({
    onSuccess(data) {
      router.push(`/jobs/${data.jobId}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JobFormData>();

  function onSubmit(values: JobFormData) {
    createJob.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-3xl font-semibold text-[#2a1a10]">Add a job</h1>
      <p className="mt-2 text-sm text-[#7a6553]">
        Save a job description to use for tailoring, cover letters, and interview prep.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#2a1a10]">Job title</label>
          <input
            {...register("title", { required: "Title is required", maxLength: 200 })}
            placeholder="e.g. Senior Frontend Engineer"
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a1a10]">Company</label>
          <input
            {...register("company", { required: "Company is required", maxLength: 200 })}
            placeholder="e.g. Stripe"
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
          />
          {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a1a10]">
            Job description
            <span className="ml-1 font-normal text-[#7a6553]">(paste the full JD)</span>
          </label>
          <textarea
            {...register("jdText", {
              required: "Job description is required",
              validate: (v) =>
                bytesOf(v) <= MAX_JD_BYTES ||
                `JD too large (max ${MAX_JD_BYTES / 1024} KB)`,
            })}
            rows={12}
            placeholder="Paste the job description here…"
            className="mt-1.5 w-full resize-y rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
          />
          {errors.jdText && <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a1a10]">
            Job posting URL <span className="font-normal text-[#7a6553]">(optional)</span>
          </label>
          <input
            {...register("url")}
            placeholder="https://…"
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
          />
        </div>

        {createJob.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {createJob.error.message}
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={createJob.isPending}
            className="rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517] disabled:opacity-60"
          >
            {createJob.isPending ? "Saving…" : "Save job"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-[#d9c9ad] px-5 py-2.5 text-sm font-medium text-[#2a1a10] transition hover:bg-[#e9dcc1]"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
