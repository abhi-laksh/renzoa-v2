"use client";

import Link from "next/link";
import dayjs from "dayjs";
import type { JobSummary } from "../../../../../api/src/features/jobs/schema";

interface JobCardProps {
  job: JobSummary;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}

export function JobCard({ job, onDelete, isDeleting }: JobCardProps) {
  return (
    <div className="flex items-start justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="min-w-0 flex-1">
        <Link
          href={`/jobs/${job.id}`}
          className="text-base font-semibold text-neutral-900 hover:text-amber-700"
        >
          {job.title}
        </Link>
        <p className="mt-0.5 text-sm text-neutral-500">{job.company}</p>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block truncate text-xs text-amber-600 hover:underline"
          >
            {job.url}
          </a>
        )}
        <p className="mt-2 text-xs text-neutral-400">
          Saved {dayjs.unix(job.createdAt).format("MMM D, YYYY")}
        </p>
      </div>
      {onDelete && (
        <button
          onClick={() => onDelete(job.id)}
          disabled={isDeleting}
          className="ml-4 shrink-0 rounded-md px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 disabled:opacity-40"
        >
          Delete
        </button>
      )}
    </div>
  );
}
