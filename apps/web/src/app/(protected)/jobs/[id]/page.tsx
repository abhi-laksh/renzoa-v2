"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId: id });
  const utils = trpc.useUtils();

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#e9dcc1]" />
        <div className="mt-4 h-4 w-40 animate-pulse rounded bg-[#e9dcc1]" />
        <div className="mt-8 h-48 animate-pulse rounded-xl bg-[#e9dcc1]" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error?.message ?? "Job not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/jobs" className="font-mono text-xs text-[#7a6553] hover:text-[#5a3825]">
            ← Jobs
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#2a1a10]">{job.title}</h1>
          <p className="mt-1 text-[#7a6553]">{job.company}</p>
          <p className="mt-1 font-mono text-xs text-[#7a6553]">
            Added {dayjs(job.createdAt).format("MMM D, YYYY")}
          </p>
        </div>
        <button
          onClick={() => {
            if (confirm("Delete this job?")) deleteJob.mutate({ jobId: id });
          }}
          disabled={deleteJob.isPending}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          Delete
        </button>
      </div>

      {job.url && (
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block truncate font-mono text-xs text-[#c89a6a] underline"
        >
          {job.url}
        </a>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/cover-letters/new?jobId=${id}`}
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517]"
        >
          Generate cover letter
        </Link>
      </div>

      {job.coverLetters.length > 0 && (
        <section className="mt-10">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#7a6553]">Cover letters</h2>
          <div className="mt-3 space-y-2">
            {job.coverLetters.map((cl) => (
              <Link
                key={cl.id}
                href={`/cover-letters/${cl.id}`}
                className="flex items-center justify-between rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-4 py-3 text-sm transition hover:bg-white"
              >
                <span>Cover letter</span>
                <span className="font-mono text-xs text-[#7a6553]">
                  {dayjs(cl.createdAt).format("MMM D")}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#7a6553]">Job description</h2>
        <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5 text-sm text-[#2a1a10]">
          {job.jdText}
        </pre>
      </section>
    </div>
  );
}
