"use client";

import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { TINT } from "@/components/site/theme";

dayjs.extend(relativeTime);

interface JobCardProps {
  job: {
    id: string;
    title: string;
    company: string;
    url: string | null;
    createdAt: number;
  };
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="group block rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 backdrop-blur-sm transition hover:border-[#5a3825]/30 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-[#2a1a10] group-hover:underline">
            {job.title}
          </h2>
          <p className="mt-0.5 truncate text-sm text-[#2a1a10]/60">{job.company}</p>
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium text-[#f5ecdc]" style={{ background: TINT }}>
          JD
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-[#2a1a10]/40">
        <span>{dayjs(job.createdAt).fromNow()}</span>
        {job.url && (
          <>
            <span>·</span>
            <span className="truncate max-w-[200px]">{job.url}</span>
          </>
        )}
      </div>
    </Link>
  );
}
