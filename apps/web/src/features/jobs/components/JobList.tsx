"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const utils = trpc.useUtils();
  const { data, isLoading, isError } = trpc.jobs.list.useQuery({ limit: 50 });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-800"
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

  const jobs = data?.items ?? [];

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-neutral-200 py-16 text-center dark:border-neutral-800">
        <p className="text-sm text-neutral-500">No saved jobs yet.</p>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-black/85"
        >
          Add your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onDelete={(id) => deleteJob.mutate({ jobId: id })}
        />
      ))}
    </div>
  );
}
