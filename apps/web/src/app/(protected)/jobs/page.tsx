"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import dayjs from "dayjs";

export default function JobsPage() {
  const { data, isLoading } = trpc.jobs.list.useQuery({ limit: 50 });
  const jobs = data?.items ?? [];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">Jobs</h1>
          <p className="mt-1 text-sm text-[#7a6553]">Track job descriptions to tailor against.</p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + Add job
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {isLoading && (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#e9dcc1]" />
            ))}
          </>
        )}

        {!isLoading && jobs.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d9c9ad] bg-white/40 py-16 text-center">
            <div className="font-mono text-xs uppercase tracking-widest text-[#7a6553]">No jobs yet</div>
            <p className="mt-2 text-sm text-[#7a6553]">Add a job to start tailoring your resume.</p>
            <Link
              href="/jobs/new"
              className="mt-5 inline-block rounded-full px-5 py-2.5 text-sm font-semibold text-[#fdf8ec]"
              style={{ background: TINT }}
            >
              Add job
            </Link>
          </div>
        )}

        {jobs.map((job) => (
          <Link
            key={job.id}
            href={`/jobs/${job.id}`}
            className="flex items-start justify-between rounded-2xl border border-[#d9c9ad] bg-white/70 p-5 transition hover:bg-white hover:shadow-sm"
          >
            <div className="min-w-0">
              <div className="truncate font-medium text-[#2a1a10]">{job.title}</div>
              <div className="mt-0.5 text-sm text-[#7a6553]">{job.company}</div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-[#7a6553]">
                {dayjs(job.createdAt).format("MMM D, YYYY")}
              </div>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-1 shrink-0 text-[#c8b89a]" aria-hidden>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
