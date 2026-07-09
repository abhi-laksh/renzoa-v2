"use client";

import { Suspense, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";

type FormData = {
  resumeId: string;
  jobId: string;
  tone: "professional" | "enthusiastic" | "concise";
};

function NewCoverLetterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultJobId = searchParams.get("jobId") ?? "";

  const { data: jobs } = trpc.jobs.list.useQuery({ limit: 100 });

  const generate = trpc.tailor.coverLetter.useMutation({
    onSuccess(data) {
      router.push(`/cover-letters/${data.coverLetterId}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: { tone: "professional", jobId: defaultJobId },
  });

  function onSubmit(values: FormData) {
    generate.mutate(values);
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-3xl font-semibold text-[#2a1a10]">Generate cover letter</h1>
      <p className="mt-2 text-sm text-[#7a6553]">
        Pick a resume and a job, then let AI write you a tailored cover letter.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#2a1a10]">Job</label>
          <select
            {...register("jobId", { required: "Select a job" })}
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
          >
            <option value="">Select a job…</option>
            {jobs?.items.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} — {j.company}
              </option>
            ))}
          </select>
          {errors.jobId && <p className="mt-1 text-xs text-red-600">{errors.jobId.message}</p>}
          {(!jobs || jobs.items.length === 0) && (
            <p className="mt-1 text-xs text-[#7a6553]">
              No jobs saved yet.{" "}
              <a href="/jobs/new" className="underline">
                Add one first.
              </a>
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a1a10]">Resume ID</label>
          <input
            {...register("resumeId", { required: "Resume ID is required" })}
            placeholder="Paste your resume ID"
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
          />
          {errors.resumeId && (
            <p className="mt-1 text-xs text-red-600">{errors.resumeId.message}</p>
          )}
          <p className="mt-1 text-xs text-[#7a6553]">
            Find your resume ID on the{" "}
            <a href="/resumes" className="underline">
              Resumes
            </a>{" "}
            page.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a1a10]">Tone</label>
          <select
            {...register("tone")}
            className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
          >
            <option value="professional">Professional</option>
            <option value="enthusiastic">Enthusiastic</option>
            <option value="concise">Concise</option>
          </select>
        </div>

        {generate.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {generate.error.message}
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={generate.isPending}
            className="rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517] disabled:opacity-60"
          >
            {generate.isPending ? "Generating…" : "Generate cover letter"}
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

export default function NewCoverLetterPage() {
  return (
    <Suspense>
      <NewCoverLetterForm />
    </Suspense>
  );
}
