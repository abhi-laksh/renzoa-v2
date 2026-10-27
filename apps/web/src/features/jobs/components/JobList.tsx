"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isPending, isError } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isPending) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-red-600">Failed to load jobs. Please refresh.</p>
    );
  }

  if (!data?.items.length) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] px-8 py-16 text-center">
        <p className="text-sm text-[var(--muted)]">No jobs yet.</p>
        <Link
          href="/jobs/new"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
        >
          + Add your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.items.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
