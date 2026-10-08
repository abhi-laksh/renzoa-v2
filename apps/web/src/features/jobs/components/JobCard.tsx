"use client";

import Link from "next/link";
import dayjs from "dayjs";
import type { JobSummary } from "../../../../../api/src/features/jobs/schema";

interface JobCardProps {
  job: JobSummary;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block rounded-lg border border-border bg-surface p-4 transition hover:border-accent hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-fg">{job.title}</p>
          <p className="mt-0.5 text-sm text-muted">{job.company}</p>
        </div>
        {job.url && (
          <span className="mt-0.5 shrink-0 rounded-full bg-border/60 px-2 py-0.5 text-xs text-muted">
            Link
          </span>
        )}
      </div>
      <p className="mt-3 text-xs text-muted/70">
        {dayjs.unix(job.createdAt).format("MMM D, YYYY")}
      </p>
    </Link>
  );
}
