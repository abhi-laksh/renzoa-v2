"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";

interface JobCardProps {
  id: string;
  title: string;
  company: string;
  url?: string | null;
  createdAt: number;
}

export function JobCard({ id, title, company, url, createdAt }: JobCardProps) {
  return (
    <div className={cn(
      "rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4",
      "flex items-start justify-between gap-4",
      "transition hover:shadow-sm",
    )}>
      <div className="min-w-0 flex-1">
        <Link
          href={`/jobs/${id}`}
          className="block text-base font-semibold text-[var(--fg)] hover:text-[var(--primary)] truncate"
        >
          {title}
        </Link>
        <p className="mt-0.5 text-sm text-[var(--muted)] truncate">{company}</p>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 block text-xs text-[var(--accent)] hover:underline truncate"
          >
            {url}
          </a>
        )}
      </div>
      <time className="shrink-0 text-xs text-[var(--muted)]">
        {dayjs(createdAt).format("MMM D, YYYY")}
      </time>
    </div>
  );
}
