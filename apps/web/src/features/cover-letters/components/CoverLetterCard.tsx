"use client";

import Link from "next/link";
import dayjs from "dayjs";
import type { CoverLetter } from "../../../../../api/src/features/cover-letter/schema";

interface CoverLetterCardProps {
  coverLetter: CoverLetter;
}

export function CoverLetterCard({ coverLetter }: CoverLetterCardProps) {
  const preview = coverLetter.body.slice(0, 120).trim();

  return (
    <Link
      href={`/cover-letters/${coverLetter.id}`}
      className="block rounded-lg border border-border bg-surface p-4 transition hover:border-accent hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="truncate font-medium text-fg capitalize">{coverLetter.tone}</p>
        <span className="mt-0.5 shrink-0 rounded-full bg-border/60 px-2 py-0.5 text-xs text-muted capitalize">
          {coverLetter.tone}
        </span>
      </div>
      {preview && (
        <p className="mt-2 line-clamp-2 text-sm text-muted leading-relaxed">{preview}…</p>
      )}
      <p className="mt-3 text-xs text-muted/70">
        {dayjs.unix(coverLetter.createdAt / 1000).format("MMM D, YYYY")}
      </p>
    </Link>
  );
}
