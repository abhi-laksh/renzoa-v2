"use client";

import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-[#2a1a10]/50">
        Loading jobs…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        Failed to load jobs: {error.message}
      </div>
    );
  }

  const jobs = data?.items ?? [];

  if (jobs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2a1a10]/20 bg-white/40 px-8 py-16 text-center">
        <p className="text-[#2a1a10]/50 text-sm">No jobs saved yet.</p>
        <p className="mt-1 text-xs text-[#2a1a10]/35">
          Add your first job description to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
