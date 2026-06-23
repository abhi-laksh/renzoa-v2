"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const jobsQuery = trpc.jobs.list.useQuery({ limit: 20 });

  if (jobsQuery.isLoading) {
    return <p className="text-sm text-neutral-500">Loading jobs…</p>;
  }

  if (jobsQuery.isError) {
    return (
      <p role="alert" className="text-sm text-red-700">
        Failed to load jobs: {jobsQuery.error.message}
      </p>
    );
  }

  const items = jobsQuery.data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-neutral-300 p-8 text-center">
        <p className="text-sm text-neutral-600">No saved jobs yet.</p>
        <Link
          href="/jobs/new"
          className="mt-3 inline-block text-sm font-medium text-neutral-900 underline"
        >
          Add your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {items.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
