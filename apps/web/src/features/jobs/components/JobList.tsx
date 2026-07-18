"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";

export function JobList() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) return <p className="text-sm text-[#2a1a10]/50">Loading…</p>;
  if (error) return <p className="text-sm text-red-600">{error.message}</p>;
  if (!data?.items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2a1a10]/20 p-12 text-center">
        <p className="text-[#2a1a10]/50">No jobs yet.</p>
        <Link
          href="/jobs/new"
          className="mt-4 inline-block rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white hover:bg-[#5a3825]/85"
        >
          Add your first job
        </Link>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.items.map((j) => (
        <JobCard key={j.id} job={j} />
      ))}
    </div>
  );
}
