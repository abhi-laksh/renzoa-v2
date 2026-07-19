"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { JobSummary } from "../types";

interface JobCardProps {
  job: JobSummary;
}

export function JobCard({ job }: JobCardProps) {
  const createdAt = new Date(job.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Link
      href={`/jobs/${job.id}`}
      className={cn(
        "group block rounded-2xl border border-neutral-200 bg-white p-5",
        "transition hover:border-neutral-300 hover:shadow-md",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-neutral-900 group-hover:text-[#5a3825]">
            {job.title}
          </p>
          <p className="mt-0.5 truncate text-sm text-neutral-500">{job.company}</p>
        </div>
        <span className="shrink-0 text-xs text-neutral-400">{createdAt}</span>
      </div>
      {job.url && (
        <p className="mt-2 truncate text-xs text-neutral-400">{job.url}</p>
      )}
    </Link>
  );
}
