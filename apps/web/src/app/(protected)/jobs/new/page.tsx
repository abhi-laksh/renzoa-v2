"use client";

export const dynamic = "force-dynamic";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";

interface JobFormValues {
  title: string;
  company: string;
  jdText: string;
  url: string;
}

const MAX_JD_CHARS = 32 * 1024;

export default function NewJobPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>();

  const create = trpc.jobs.create.useMutation({
    onSuccess() {
      router.replace("/jobs");
    },
  });

  function onSubmit(values: JobFormValues) {
    create.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/jobs" className="text-sm text-neutral-500 hover:text-neutral-800 transition">
          ← Jobs
        </Link>
        <span className="text-neutral-300">/</span>
        <span className="text-sm font-medium text-neutral-900">Add job</span>
      </div>

      <h1 className="text-2xl font-semibold text-neutral-900">Add a job</h1>
      <p className="mt-2 text-sm text-neutral-500">Paste the job description to use it for tailoring.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-neutral-700" htmlFor="title">
            Job title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            placeholder="Software Engineer"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
            {...register("title", { required: "Title is required" })}
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700" htmlFor="company">
            Company <span className="text-red-500">*</span>
          </label>
          <input
            id="company"
            type="text"
            placeholder="Acme Corp"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
            {...register("company", { required: "Company is required" })}
          />
          {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700" htmlFor="url">
            Job URL (optional)
          </label>
          <input
            id="url"
            type="url"
            placeholder="https://example.com/jobs/123"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500"
            {...register("url")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700" htmlFor="jdText">
            Job description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="jdText"
            rows={12}
            placeholder="Paste the full job description here…"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500 resize-y"
            {...register("jdText", {
              required: "Job description is required",
              maxLength: { value: MAX_JD_CHARS, message: "Job description is too long (max 32 KB)" },
            })}
          />
          {errors.jdText && <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>}
        </div>

        {create.isError && (
          <p role="alert" className="text-sm text-red-600">
            {create.error.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || create.isPending}
          className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 transition"
        >
          {create.isPending ? "Saving…" : "Save job"}
        </button>
      </form>
    </main>
  );
}
