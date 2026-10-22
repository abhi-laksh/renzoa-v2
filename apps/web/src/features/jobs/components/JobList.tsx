"use client";

import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";
import Link from "next/link";

export function JobList() {
  const { data, isLoading } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (!data?.items.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[#2a1a10]/20 p-10 text-center">
        <p className="text-sm text-[#2a1a10]/50">No jobs saved yet.</p>
        <Link
          href="/jobs/new"
          className="mt-3 inline-block rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          Add your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.items.map((job) => (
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