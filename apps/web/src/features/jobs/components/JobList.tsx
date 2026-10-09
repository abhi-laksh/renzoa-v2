"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-500">Failed to load jobs. Please refresh.</p>
    );
  }

  const jobs = data?.items ?? [];

  if (jobs.length === 0) {
    return (
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 px-8 py-14 text-center">
        <div className="text-4xl mb-3">💼</div>
        <h3 className="font-semibold text-[#2a1a10]">No jobs saved yet</h3>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Save a job description to start tailoring your resume.
        </p>
        <Link
          href="/jobs/new"
          className="mt-5 inline-block rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          Add first job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {jobs.map((job) => (
        <Link
          key={job.id}
          href={`/jobs/${job.id}`}
          className="flex items-start justify-between rounded-xl border border-[#2a1a10]/10 bg-white px-5 py-4 transition hover:border-[#c89a6a]/60 hover:bg-[#fdf7ef]"
        >
          <div>
            <p className="font-semibold text-[#2a1a10]">{job.title}</p>
            <p className="mt-0.5 text-sm text-[#2a1a10]/65">{job.company}</p>
          </div>
          <span className="ml-4 shrink-0 text-xs text-[#2a1a10]/40">
            {formatDate(new Date(job.createdAt).toISOString())}
          </span>
        </Link>
      ))}
    </div>
  );
}
