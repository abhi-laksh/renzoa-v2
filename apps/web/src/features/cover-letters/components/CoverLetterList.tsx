"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterCard } from "./CoverLetterCard";

export function CoverLetterList() {
  const { data, isLoading, error } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Failed to load cover letters: {error.message}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-[var(--border)] py-16 text-center">
        <div className="grid size-12 place-items-center rounded-full bg-[var(--border)]/40">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--muted)]">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        </div>
        <div>
          <p className="font-medium text-[var(--fg)]">No cover letters yet</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Generate a tailored cover letter from your resume and a job description
          </p>
        </div>
        <Link
          href="/cover-letters/new"
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90"
        >
          Generate first cover letter
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((cl) => (
        <CoverLetterCard
          key={cl.id}
          id={cl.id}
          tone={cl.tone}
          resumeId={cl.resumeId}
          jobId={cl.jobId}
          createdAt={cl.createdAt}
          bodyPreview={cl.body.slice(0, 180)}
        />
      ))}
    </div>
  );
}
