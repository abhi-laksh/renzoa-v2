import Link from "next/link";
import dayjs from "dayjs";
import type { JobSummary } from "../../../../../api/src/features/jobs/schema";

export function JobCard({ job }: { job: JobSummary }) {
  const date = dayjs(job.createdAt).format("MMM D, YYYY");

  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block rounded-xl border p-5 transition hover:shadow-md"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{job.title}</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
            {job.company}
          </p>
        </div>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 text-xs underline underline-offset-2"
            style={{ color: "var(--accent)" }}
          >
            View posting
          </a>
        )}
      </div>
      <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>
        Saved {date}
      </p>
    </Link>
  );
}
