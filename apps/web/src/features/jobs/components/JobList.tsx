"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./JobCard";
import { TINT } from "@/components/site/theme";

export function JobList() {
  const { data, isPending, isError } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-[#2a1a10]/8" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
        Failed to load jobs. Please refresh.
      </div>
    );
  }

  if (!data?.items.length) {
    return (
      <div className="rounded-xl border border-dashed border-[#d9c9ad] bg-[#fbf6ea]/60 py-16 text-center">
        <p className="font-serif text-xl italic text-[#2a1a10]">No jobs yet.</p>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          Save a job description to start tailoring your resume.
        </p>
        <Link
          href="/jobs/new"
          className="mt-6 inline-block rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          Add first job →
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {data.items.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
