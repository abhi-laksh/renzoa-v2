"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-border/40" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">Failed to load jobs: {error.message}</p>
    );
  }

  if (!data?.items.length) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted">No saved jobs yet.</p>
        <Link
          href="/jobs/new"
          className="mt-3 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
        >
          Add your first job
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
