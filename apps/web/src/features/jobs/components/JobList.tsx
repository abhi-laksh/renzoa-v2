"use client";

import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";
import Link from "next/link";

export function JobList() {
  const { data, isLoading, error, refetch } = trpc.jobs.list.useQuery({ limit: 50 });
  const deleteMut = trpc.jobs.delete.useMutation({ onSuccess: () => refetch() });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-neutral-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-500">Failed to load jobs: {error.message}</p>
    );
  }

  const items = data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 py-16 text-center">
        <p className="text-neutral-500">No jobs saved yet.</p>
        <Link
          href="/jobs/new"
          className="mt-4 inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
        >
          Save your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onDelete={(id) => deleteMut.mutate({ jobId: id })}
          isDeleting={deleteMut.isPending && deleteMut.variables?.jobId === job.id}
        />
      ))}
    </div>
  );
}
