import Link from "next/link";
import { formatDate } from "@/lib/utils";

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
      className="group flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 transition hover:border-[var(--primary)]/40 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-[var(--fg)] group-hover:text-[var(--primary)]">
            {job.title}
          </p>
          <p className="mt-0.5 text-sm text-[var(--muted)]">{job.company}</p>
        </div>
        <span className="shrink-0 text-xs text-[var(--muted)]">
          {formatDate(new Date(job.createdAt))}
        </span>
      </div>
      {job.url && (
        <p className="mt-1 truncate text-xs text-[var(--muted)]">{job.url}</p>
      )}
    </Link>
  );
}
