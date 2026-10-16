"use client";

import Link from "next/link";
import type { JobSummary } from "../../../../../api/src/features/jobs/schema";

interface JobCardProps {
  job: JobSummary;
  onDelete?: (jobId: string) => void;
}

export function JobCard({ job, onDelete }: JobCardProps) {
  const createdAt = new Date(job.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="group relative flex flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-300 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/jobs/${job.id}`}
            className="block truncate text-base font-semibold hover:underline"
          >
            {job.title}
          </Link>
          <p className="mt-0.5 truncate text-sm text-neutral-500">{job.company}</p>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(job.id)}
            className="shrink-0 text-xs text-neutral-400 opacity-0 transition hover:text-red-500 group-hover:opacity-100"
            aria-label="Delete job"
          >
            Delete
          </button>
        )}
      </div>
      <div className="flex items-center gap-3 text-xs text-neutral-400">
        <span>{createdAt}</span>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate hover:underline hover:text-neutral-600"
            onClick={(e) => e.stopPropagation()}
          >
            {new URL(job.url).hostname}
          </a>
        )}
      </div>
    </div>
  );
}
