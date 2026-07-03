"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

function timeAgo(ms: number): string {
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/50" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load jobs: {error.message}
      </div>
    );
  }

  if (!data?.items.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#2a1a10]/20 bg-white/40 py-20 text-center">
        <div className="font-mono text-xs uppercase tracking-widest text-[#2a1a10]/45">No jobs saved</div>
        <p className="mt-2 text-sm text-[#2a1a10]/60">Add a job description to tailor your resume or generate a cover letter.</p>
        <Link
          href="/jobs/new"
          className="mt-6 rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
          style={{ background: TINT }}
        >
          Add a job →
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
          className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/55 px-5 py-4 shadow-sm backdrop-blur transition hover:bg-white/75 hover:shadow-md"
        >
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{job.title}</div>
            <div className="mt-0.5 text-xs text-[#2a1a10]/55">{job.company}</div>
          </div>
          <div className="ml-4 shrink-0 font-mono text-[11px] text-[#2a1a10]/40">
            {timeAgo(job.createdAt)}
          </div>
        </Link>
      ))}
    </div>
  );
}
