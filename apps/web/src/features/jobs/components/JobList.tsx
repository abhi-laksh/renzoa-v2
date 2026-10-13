"use client";

import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";
import Link from "next/link";

export function JobList() {
  const { data, isPending, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isPending) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-neutral-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600">Failed to load jobs: {error.message}</p>;
  }

  const items = data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-200 p-10 text-center">
        <p className="text-sm text-neutral-500">No jobs saved yet.</p>
        <Link
          href="/jobs/new"
          className="mt-3 inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 transition-colors"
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
          url={job.url ?? null}
          createdAt={job.createdAt}
        />
      ))}
    </div>
  );
}
