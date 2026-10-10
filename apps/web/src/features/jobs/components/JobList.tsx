"use client";

import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    trpc.jobs.list.useInfiniteQuery(
      { limit: 20 },
      { getNextPageParam: (last) => last.nextCursor ?? undefined },
    );

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl bg-[var(--border)]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        Failed to load jobs: {error.message}
      </p>
    );
  }

  const items = data?.pages.flatMap((p) => p.items) ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] px-6 py-12 text-center">
        <p className="text-sm text-[var(--muted)]">No jobs saved yet.</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Add a job description to start tailoring your resume.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
      {hasNextPage && (
        <button
          type="button"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="w-full rounded-xl border border-[var(--border)] py-3 text-sm text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--fg)] disabled:opacity-60"
        >
          {isFetchingNextPage ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
