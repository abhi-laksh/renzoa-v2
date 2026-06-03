"use client";

import Link from "next/link";
import { Briefcase, ExternalLink } from "lucide-react";
import dayjs from "dayjs";

export interface JobCardJob {
  id: string;
  title: string;
  company: string;
  url: string | null;
  createdAt: number;
}

export function JobCard({ job }: { job: JobCardJob }) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block rounded-lg border border-[var(--border)] bg-white p-5 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-indigo-50 text-[var(--primary)]">
          <Briefcase size={18} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-[var(--fg)]">{job.title}</h3>
          <p className="truncate text-sm text-[var(--muted)]">{job.company}</p>
          <div className="mt-2 flex items-center gap-3 text-xs text-[var(--muted)]">
            <span>{dayjs(job.createdAt).format("MMM D, YYYY")}</span>
            {job.url ? (
              <span className="inline-flex items-center gap-1">
                <ExternalLink size={12} aria-hidden />
                Source
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}
