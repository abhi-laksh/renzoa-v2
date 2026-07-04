import Link from "next/link";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

type JobSummary = inferRouterOutputs<AppRouter>["jobs"]["list"]["items"][number];

interface JobCardProps {
  job: JobSummary;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="group flex flex-col gap-2 rounded-xl border border-[#d9c9ad] bg-[#fbf6ea] p-5 transition hover:border-[#5a3825]/40 hover:bg-white"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#2a1a10]">{job.title}</p>
          <p className="mt-0.5 text-sm text-[#2a1a10]/65">{job.company}</p>
        </div>
        <span
          className="shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#f5ecdc]"
          style={{ background: TINT }}
        >
          JD
        </span>
      </div>
      <div className="flex items-center gap-3 pt-1">
        <span className="font-mono text-[11px] text-[#2a1a10]/45">Added {formatDate(job.createdAt)}</span>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="font-mono text-[11px] underline underline-offset-2 transition hover:text-[#5a3825]"
            style={{ color: TINT }}
          >
            View posting ↗
          </a>
        )}
      </div>
    </Link>
  );
}
