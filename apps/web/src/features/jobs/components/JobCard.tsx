import Link from "next/link";
import type { JobSummary } from "../../../../../api/src/features/jobs/schema";
import { cn } from "@/lib/utils";

interface JobCardProps {
  job: JobSummary;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}

export function JobCard({ job, onDelete, isDeleting }: JobCardProps) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/jobs/${job.id}`} className="group flex-1">
          <h3 className="font-semibold text-[var(--fg)] group-hover:text-[var(--primary)] transition">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm text-[var(--muted)]">{job.company}</p>
          {job.url && (
            <p className="mt-1 truncate text-xs text-[var(--accent)]">{job.url}</p>
          )}
        </Link>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(job.id)}
            disabled={isDeleting}
            className={cn(
              "rounded px-2 py-1 text-xs transition",
              isDeleting
                ? "cursor-not-allowed opacity-50"
                : "text-[var(--muted)] hover:bg-red-50 hover:text-red-600",
            )}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
