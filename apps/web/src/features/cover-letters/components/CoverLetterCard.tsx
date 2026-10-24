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
    <Link href={`/cover-letters/${coverLetter.id}`}>
      <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:shadow-md hover:border-amber-300">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-neutral-700 leading-relaxed line-clamp-2">
              {preview}
              {coverLetter.body.length > 120 ? "…" : ""}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 capitalize">
                {coverLetter.tone}
              </span>
              <span className="text-xs text-neutral-400">
                {dayjs.unix(coverLetter.createdAt).format("MMM D, YYYY")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
