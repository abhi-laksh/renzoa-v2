"use client";

import { Mail } from "lucide-react";
import { useList, useJobs } from "../hooks/useCoverLetters";
import { CoverLetterCard } from "./CoverLetterCard";

export function CoverLetterList() {
  const letters = useList();
  const jobs = useJobs();

  if (letters.isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-lg border border-border bg-surface"
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }

  if (letters.isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-border bg-surface p-6 text-sm text-fg"
      >
        Could not load your cover letters. {letters.error?.message}
      </div>
    );
  }

  const items = letters.data ?? [];
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface p-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className="text-lg font-semibold text-fg">No cover letters yet</h2>
        <p className="max-w-sm text-sm text-muted">
          Generate your first tailored cover letter by picking a resume and a job.
        </p>
      </div>
    );
  }

  // Look up job titles for friendlier card headers.
  const jobsById = new Map((jobs.data?.items ?? []).map((j) => [j.id, j.title]));

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map((cl) => (
        <li key={cl.id}>
          <CoverLetterCard
            id={cl.id}
            jobTitle={jobsById.get(cl.jobId)}
            tone={cl.tone}
            strategy={cl.strategy}
            createdAt={cl.createdAt}
          />
        </li>
      ))}
    </ul>
  );
}
