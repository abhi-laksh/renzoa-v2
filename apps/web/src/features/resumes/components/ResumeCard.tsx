"use client";

import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface ResumeCardProps {
  id: string;
  name: string | null;
  headline: string | null;
  parseStatus: string | null;
  updatedAt: number;
}

export function ResumeCard({ id, name, headline, parseStatus, updatedAt }: ResumeCardProps) {
  const isParsed = parseStatus === "complete" || parseStatus === "partial";
  return (
    <Link
      href={`/resumes/${id}`}
      className="block rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 transition hover:border-[var(--accent)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-medium text-[var(--fg)]">
            {name ?? "Untitled resume"}
          </p>
          {headline && (
            <p className="mt-0.5 truncate text-sm text-[var(--muted)]">{headline}</p>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span
            className={[
              "rounded-full px-2 py-0.5 text-xs font-medium",
              isParsed
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700",
            ].join(" ")}
          >
            {parseStatus ?? "processing"}
          </span>
          <span className="text-xs text-[var(--muted)]">
            {dayjs(updatedAt).fromNow()}
          </span>
        </div>
      </div>
    </Link>
  );
}
