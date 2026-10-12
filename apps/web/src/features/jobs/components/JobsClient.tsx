"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT, HEAD } from "@/components/site/theme";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export function JobsClient() {
  const { data, isLoading, error } = trpc.jobs.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-2xl bg-white/55 border border-[#2a1a10]/10"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load jobs. {error.message}
      </div>
    );
  }

  const jobs = data?.items ?? [];

  if (jobs.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#2a1a10]/20 bg-white/35 p-12 text-center">
        <div className="text-4xl">💼</div>
        <h3 className={`${HEAD} mt-4 text-xl`}>No jobs yet</h3>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          Add a job description to start tailoring your resume.
        </p>
        <Link
          href="/jobs/new"
          className="mt-6 inline-block rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          Add your first job
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {jobs.map((job) => (
        <Link
          key={job.id}
          href={`/jobs/${job.id}`}
          className={cn(
            "flex items-center justify-between rounded-2xl border border-[#2a1a10]/10 bg-white/55 p-5 transition hover:bg-white/75 hover:shadow-sm",
          )}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-semibold">{job.title}</h3>
              {job.company && (
                <span className="shrink-0 rounded-md bg-[#5a3825]/10 px-2 py-0.5 text-xs font-medium" style={{ color: TINT }}>
                  {job.company}
                </span>
              )}
            </div>
            {job.url && (
              <p className="mt-1 truncate text-xs text-[#2a1a10]/50">{job.url}</p>
            )}
          </div>
          <div className="ml-4 shrink-0 font-mono text-xs text-[#2a1a10]/40">
            {dayjs(job.createdAt).fromNow()}
          </div>
        </Link>
      ))}
    </div>
  );
}
