"use client";

import { use } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: job, isLoading, isError } = trpc.jobs.get.useQuery({ jobId: id });
  const utils = trpc.useUtils();

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      window.location.href = "/jobs";
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#2a1a10]/10" />
        <div className="mt-4 h-64 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-red-600">Job not found.</p>
        <Link href="/jobs" className="mt-2 inline-block text-sm text-[#5a3825] underline">
          ← Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]">
          ← Back to jobs
        </Link>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-8 shadow-sm">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#2a1a10]">{job.title}</h1>
            <p className="mt-1 text-base text-[#2a1a10]/70">{job.company}</p>
            {job.url && (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block truncate font-mono text-xs text-[#5a3825] hover:underline"
              >
                {job.url}
              </a>
            )}
            <p className="mt-2 font-mono text-xs text-[#2a1a10]/40">
              Added {dayjs(job.createdAt).format("MMM D, YYYY")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this job?")) deleteJob.mutate({ jobId: id });
            }}
            disabled={deleteJob.isPending}
            className="shrink-0 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            Delete
          </button>
        </div>

        <div className="mb-8">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/50">
            Job Description
          </h2>
          <pre className="whitespace-pre-wrap rounded-xl bg-[#f5ecdc]/60 px-4 py-4 text-sm text-[#2a1a10]/80 leading-relaxed">
            {job.jdText}
          </pre>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#2a1a10]/50">
            Tailor a resume to this job
          </h2>
          <Link
            href="/resumes"
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:opacity-90"
            style={{ background: TINT }}
          >
            Go to Resumes →
          </Link>
        </div>
      </div>
    </div>
  );
}
