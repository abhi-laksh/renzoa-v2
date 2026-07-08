import Link from "next/link";
import dayjs from "dayjs";

interface CoverLetterCardProps {
  id: string;
  tone: string;
  resumeId: string;
  jobId: string;
  createdAt: number;
  bodyPreview?: string;
}

export function CoverLetterCard({ id, tone, resumeId, jobId, createdAt, bodyPreview }: CoverLetterCardProps) {
  return (
    <Link
      href={`/cover-letters/${id}`}
      className="group block rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-xs capitalize text-[var(--muted)]">
              {tone}
            </span>
          </div>
          {bodyPreview && (
            <p className="mt-2 line-clamp-2 text-sm text-[var(--fg)]">{bodyPreview}</p>
          )}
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
      <p className="mt-3 text-xs text-[var(--muted)]">{dayjs(createdAt).format("MMM D, YYYY")}</p>
    </Link>
  );
}
