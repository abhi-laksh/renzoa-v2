"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600">Failed to load jobs: {error.message}</p>;
  }

  if (!data?.items.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#2a1a10]/20 py-16 text-center">
        <div className="grid size-12 place-items-center rounded-xl bg-[#2a1a10]/5">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#2a1a10]/30">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        </div>
        <div>
          <p className="font-medium text-[#2a1a10]">No jobs saved yet</p>
          <p className="mt-1 text-sm text-[#2a1a10]/50">Save a job description to tailor your resume to it.</p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-4 py-2 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:-translate-y-0.5"
          style={{ background: TINT }}
        >
          Add job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.items.map((job) => (
        <Link
          key={job.id}
          href={`/jobs/${job.id}`}
          className="flex items-center justify-between gap-4 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 shadow-sm backdrop-blur-sm transition hover:border-[#2a1a10]/20 hover:shadow-md"
        >
          <div className="flex items-center gap-4">
            <div
              className="grid size-9 shrink-0 place-items-center rounded-lg"
              style={{ background: `${TINT}15` }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TINT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
            </div>
            <div>
              <p className="font-medium text-[#2a1a10]">{job.title}</p>
              <p className="text-sm text-[#2a1a10]/50">{job.company ?? "Unknown company"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#2a1a10]/40">
              {new Date(job.createdAt).toLocaleDateString()}
            </span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#2a1a10]/30">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </div>
        </Link>
      ))}
    </div>
  );
}
