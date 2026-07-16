"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JOBS_EMPTY_BODY, JOBS_EMPTY_CTA, JOBS_EMPTY_TITLE } from "../constants";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    trpc.jobs.list.useInfiniteQuery(
      { limit: 20 },
      { getNextPageParam: (page) => page.nextCursor ?? undefined },
    );

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl border border-[--border] bg-[--surface]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Failed to load jobs: {error.message}
      </p>
    );
  }

  const items = data?.pages.flatMap((p) => p.items) ?? [];

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-[--border] bg-[--surface] py-16 text-center">
        <div>
          <p className="font-semibold text-[--fg]">{JOBS_EMPTY_TITLE}</p>
          <p className="mt-1 max-w-xs text-sm text-[--muted]">{JOBS_EMPTY_BODY}</p>
        </div>
        <Link
          href="/jobs/new"
          className="inline-flex items-center rounded-lg bg-[--primary] px-4 py-2 text-sm font-medium text-[--primary-fg] transition hover:opacity-90"
        >
          {JOBS_EMPTY_CTA}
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
          url={job.url ?? null}
          createdAt={job.createdAt}
        />
      ))}
      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="w-full rounded-lg border border-[--border] py-2 text-sm text-[--muted] transition hover:border-[--primary]/40 hover:text-[--primary] disabled:opacity-50"
        >
          {isFetchingNextPage ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}
