import Link from "next/link";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";

interface JobCardProps {
  id: string;
  title: string;
  company: string;
  url: string | null | undefined;
  createdAt: number;
}

export function JobCard({ id, title, company, url, createdAt }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${id}`}
      className="group block rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-[var(--fg)] group-hover:text-[var(--primary)]">
            {title}
          </h3>
          <p className="mt-0.5 text-sm text-[var(--muted)]">{company}</p>
        </div>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="mt-1 shrink-0 text-[var(--muted)] transition group-hover:text-[var(--primary)]"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="text-xs text-[var(--muted)]">{dayjs(createdAt).format("MMM D, YYYY")}</span>
        {url && (
          <span
            className="max-w-[200px] truncate rounded-full bg-[var(--border)]/50 px-2 py-0.5 text-xs text-[var(--muted)]"
            title={url}
          >
            {new URL(url).hostname}
          </span>
        )}
      </div>
    </Link>
  );
}
