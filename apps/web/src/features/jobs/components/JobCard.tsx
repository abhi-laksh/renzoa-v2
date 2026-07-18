import Link from "next/link";
import dayjs from "dayjs";
import type { JobSummary } from "../../../../../../api/src/features/jobs/schema";

export function JobCard({ job }: { job: JobSummary }) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="flex flex-col gap-1 rounded-2xl border border-[#2a1a10]/10 bg-white/70 p-5 transition hover:border-[#5a3825]/30 hover:shadow-md"
    >
      <p className="font-semibold text-[#2a1a10]">{job.title}</p>
      <p className="text-sm text-[#2a1a10]/60">{job.company}</p>
      <p className="mt-2 text-xs text-[#2a1a10]/40">
        {dayjs.unix(job.createdAt).format("D MMM YYYY")}
      </p>
    </Link>
  );
}
