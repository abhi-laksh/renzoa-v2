"use client";

import Link from "next/link";
import { TINT } from "@/components/site/theme";

interface JobCardProps {
  job: {
    id: string;
    title: string;
    company: string;
    url: string | null;
    createdAt: number;
  };
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}

export function JobCard({ job, onDelete, isDeleting }: JobCardProps) {
  const date = new Date(job.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="group relative flex items-start justify-between rounded-2xl border border-[#2a1a10]/10 bg-white/60 px-5 py-4 backdrop-blur transition hover:bg-white hover:shadow-sm">
      <Link href={`/jobs/${job.id}`} className="flex-1 min-w-0">
        <div className="font-medium text-[#2a1a10]">{job.title}</div>
        <div className="mt-0.5 text-sm text-[#2a1a10]/60">{job.company}</div>
        <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/40">
          {date}
        </div>
      </Link>
      <div className="flex shrink-0 items-center gap-2 pl-4">
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50 transition hover:bg-[#2a1a10]/8 hover:text-[#2a1a10]"
          >
            JD ↗
          </a>
        )}
        {onDelete && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onDelete(job.id);
            }}
            disabled={isDeleting}
            className="rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/40 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          >
            {isDeleting ? "…" : "Delete"}
          </button>
        )}
      </div>
      <Link href={`/jobs/${job.id}`} className="absolute inset-0 rounded-2xl" aria-hidden="true" tabIndex={-1} />
    </div>
  );
}
