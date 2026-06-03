"use client";

import Link from "next/link";
import { Mail, Eye } from "lucide-react";

export type CoverLetterCardProps = {
  id: string;
  jobTitle?: string;
  tone: string;
  strategy: string;
  createdAt: number;
};

function formatDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function CoverLetterCard({ id, jobTitle, tone, strategy, createdAt }: CoverLetterCardProps) {
  return (
    <Link
      href={`/cover-letters/${id}`}
      className="group flex min-h-[44px] flex-col gap-3 rounded-lg border border-border bg-surface p-5 transition-colors hover:border-primary focus-visible:border-primary"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Mail className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="text-base font-semibold text-fg">
            {jobTitle ?? "Untitled role"}
          </h3>
        </div>
        <span className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-primary transition-opacity group-hover:opacity-80">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Open
        </span>
      </div>
      <dl className="grid grid-cols-3 gap-3 text-xs text-muted">
        <div>
          <dt className="font-medium text-fg">Tone</dt>
          <dd className="mt-0.5 capitalize">{tone}</dd>
        </div>
        <div>
          <dt className="font-medium text-fg">Strategy</dt>
          <dd className="mt-0.5 capitalize">{strategy}</dd>
        </div>
        <div>
          <dt className="font-medium text-fg">Created</dt>
          <dd className="mt-0.5">{formatDate(createdAt)}</dd>
        </div>
      </dl>
    </Link>
  );
}
