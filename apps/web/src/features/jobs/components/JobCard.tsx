"use client";

import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export interface JobCardData {
  id: string;
  title: string;
  company: string;
  url: string | null;
  createdAt: number;
}

interface JobCardProps {
  job: JobCardData;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 transition hover:border-[var(--accent)] hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-[var(--fg)]">{job.title}</p>
          <p className="mt-0.5 truncate text-sm text-[var(--muted)]">{job.company}</p>
        </div>
        <time
          dateTime={new Date(job.createdAt).toISOString()}
          className="shrink-0 text-xs text-[var(--muted)]"
        >
          {dayjs(job.createdAt).fromNow()}
        </time>
      </div>
      {job.url && (
        <p className="mt-2 truncate text-xs text-[var(--accent)]">{job.url}</p>
      )}
    </Link>
  );
}
