"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-[var(--border)]/30" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        Failed to load jobs: {error.message}
      </p>
    );
  }

  const items = data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-[var(--border)] p-10 text-center">
        <p className="text-[var(--muted)]">No saved jobs yet.</p>
        <Link
          href="/jobs/new"
          className="mt-3 inline-block rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] hover:opacity-90"
        >
          Add your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((job) => (
        <JobCard
          key={job.id}
          id={job.id}
          title={job.title}
          company={job.company}
          url={job.url}
          createdAt={job.createdAt}
        />
      ))}
    </div>
  );
}
