import Link from "next/link";
import type { JobSummary } from "../../../../../api/src/features/jobs/schema";

interface JobCardProps {
  job: JobSummary;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block rounded-lg border border-neutral-200 p-4 transition hover:border-neutral-400"
    >
      <h3 className="font-medium text-neutral-900">{job.title}</h3>
      <p className="text-sm text-neutral-600">{job.company}</p>
      <p className="mt-2 text-xs text-neutral-400">
        {new Date(job.createdAt).toLocaleDateString()}
      </p>
    </Link>
  );
}
