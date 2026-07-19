"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JOBS_LABELS } from "../constants";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isLoading, isError } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-red-600">Failed to load jobs. Please try again.</p>
    );
  }

  const items = data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-200 px-8 py-16 text-center">
        <p className="text-sm font-medium text-neutral-700">{JOBS_LABELS.emptyHeading}</p>
        <p className="mt-1 text-sm text-neutral-500">{JOBS_LABELS.emptyBody}</p>
        <Link
          href="/jobs/new"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#5a3825]/90"
        >
          {JOBS_LABELS.emptyAction}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
