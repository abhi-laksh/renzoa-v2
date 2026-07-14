"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import Link from "next/link";

interface JobFormValues {
  title: string;
  company: string;
  jdText: string;
  url: string;
}

export default function NewJobPage() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JobFormValues>();

  const createMut = trpc.jobs.create.useMutation({
    onSuccess(data) {
      utils.jobs.list.invalidate();
      router.replace(`/jobs/${data.jobId}`);
    },
  });

  function onSubmit(values: JobFormValues) {
    createMut.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-2 text-sm text-[#7a6553]">
        <Link href="/jobs" className="hover:text-[#2a1a10]">Jobs</Link>
        <span>/</span>
        <span className="text-[#2a1a10]">New</span>
      </div>

      <h1 className="mt-4 text-2xl font-semibold text-[#2a1a10]">Add a job</h1>
      <p className="mt-1 text-sm text-[#7a6553]">Paste the job description to tailor your resume against it.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553]">Job title *</span>
            <input
              {...register("title", { required: "Required" })}
              placeholder="Senior Frontend Engineer"
              className="mt-1.5 w-full rounded-xl border border-[#d9c9ad] bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#c8b89a] focus:border-[#5a3825] focus:outline-none"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </label>

          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553]">Company *</span>
            <input
              {...register("company", { required: "Required" })}
              placeholder="Stripe"
              className="mt-1.5 w-full rounded-xl border border-[#d9c9ad] bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#c8b89a] focus:border-[#5a3825] focus:outline-none"
            />
            {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
          </label>
        </div>

        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553]">Job URL (optional)</span>
          <input
            {...register("url")}
            type="url"
            placeholder="https://stripe.com/jobs/..."
            className="mt-1.5 w-full rounded-xl border border-[#d9c9ad] bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#c8b89a] focus:border-[#5a3825] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553]">Job description *</span>
          <textarea
            {...register("jdText", { required: "Required", minLength: { value: 10, message: "Too short" } })}
            rows={12}
            placeholder="Paste the full job description here…"
            className="mt-1.5 w-full rounded-xl border border-[#d9c9ad] bg-white/70 px-4 py-3 text-sm text-[#2a1a10] placeholder:text-[#c8b89a] focus:border-[#5a3825] focus:outline-none resize-y"
          />
          {errors.jdText && <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>}
        </label>

        {createMut.error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {createMut.error.message}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={createMut.isPending}
            className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90 disabled:opacity-60"
            style={{ background: TINT }}
          >
            {createMut.isPending ? "Saving…" : "Save job"}
          </button>
          <Link
            href="/jobs"
            className="rounded-full border border-[#d9c9ad] px-6 py-2.5 text-sm text-[#7a6553] hover:bg-[#e9dcc1] transition"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
