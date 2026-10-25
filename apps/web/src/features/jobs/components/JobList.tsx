"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="mt-8 space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-[#fdf8ec]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load jobs: {error.message}
      </div>
    );
  }

  if (!data?.items.length) {
    return (
      <div className="mt-8 rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-8 text-center">
        <p className="font-serif text-lg italic text-[#7a6553]">No jobs saved yet.</p>
        <p className="mt-2 text-sm text-[#7a6553]">
          Save a job description to target it with AI-powered tailoring.
        </p>
        <Link
          href="/jobs/new"
          className="mt-4 inline-block rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
        >
          Save your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {data.items.map((job) => (
        <Link
          key={job.id}
          href={`/jobs/${job.id}`}
          className="flex items-center justify-between rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] px-5 py-4 transition hover:border-[#5a3825]/50 hover:shadow-sm"
        >
          <div>
            <p className="font-medium text-[#2a1a10]">{job.title}</p>
            <p className="mt-0.5 text-sm text-[#7a6553]">{job.company}</p>
          </div>
          <div className="text-right">
            <span className="font-mono text-xs text-[#7a6553]">
              {new Date(job.createdAt).toLocaleDateString()}
            </span>
            <svg className="ml-3 inline text-[#c89a6a]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </Link>
      ))}
    </div>
  );
}
