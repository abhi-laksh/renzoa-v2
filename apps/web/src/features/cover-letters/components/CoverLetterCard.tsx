"use client";

import Link from "next/link";
import dayjs from "dayjs";
import type { CoverLetter } from "../../../../../api/src/features/cover-letter/schema";
import { cn } from "@/lib/utils";

interface Props {
  coverLetter: CoverLetter;
}

const TONE_LABELS: Record<string, string> = {
  professional: "Professional",
  enthusiastic: "Enthusiastic",
  concise: "Concise",
};

export function CoverLetterCard({ coverLetter }: Props) {
  return (
    <div className="group rounded-xl border border-border bg-surface p-5 transition hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <Link href={`/cover-letters/${coverLetter.id}`}>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              {TONE_LABELS[coverLetter.tone] ?? coverLetter.tone}
            </p>
            <p className="mt-1.5 line-clamp-2 text-sm text-fg leading-relaxed group-hover:text-primary transition">
              {coverLetter.body.slice(0, 120)}…
            </p>
            <p className="mt-2 text-xs text-muted/70">
              {dayjs.unix(coverLetter.createdAt).format("MMM D, YYYY")}
            </p>
          </Link>
        </div>
        <Link
          href={`/cover-letters/${coverLetter.id}`}
          className={cn(
            "ml-4 shrink-0 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary",
            "transition hover:bg-primary/20",
          )}
        >
          View
        </Link>
      </div>
    </div>
  );
}
