"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobList } from "@/features/jobs/components/JobList";
import { JOBS_COPY } from "@/features/jobs/constants";

export default function JobsPage() {
  const { data, isPending, error } = trpc.jobs.list.useQuery({ limit: 50 });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">{JOBS_COPY.pageTitle}</h1>
          <p className="mt-1 text-sm text-[#7a6553]">{JOBS_COPY.pageDescription}</p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full bg-[#5a3825] px-4 py-2 text-sm font-semibold text-[#fdf8ec] shadow transition hover:bg-[#5a3825]/85"
        >
          + Save a job
        </Link>
      </div>

      {isPending && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-[#d9c9ad]/40" />
          ))}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-700">Failed to load jobs. Please refresh.</p>
      )}

      {data && data.items.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-[#d9c9ad] py-20 text-center">
          <p className="text-lg font-medium text-[#2a1a10]">{JOBS_COPY.emptyTitle}</p>
          <p className="max-w-xs text-sm text-[#7a6553]">{JOBS_COPY.emptyDescription}</p>
          <Link
            href="/jobs/new"
            className="rounded-full bg-[#5a3825] px-5 py-2 text-sm font-semibold text-[#fdf8ec] shadow transition hover:bg-[#5a3825]/85"
          >
            {JOBS_COPY.emptyAction}
          </Link>
        </div>
      )}

      {data && data.items.length > 0 && <JobList jobs={data.items} />}
    </div>
  );
}
