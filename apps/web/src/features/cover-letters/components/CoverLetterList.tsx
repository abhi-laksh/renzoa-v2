"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterCard } from "./CoverLetterCard";

export function CoverLetterList() {
  const { data, isLoading, error } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-lg bg-border/40" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        Failed to load cover letters. Please try again.
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
        <div className="mb-3 text-4xl">✉️</div>
        <h3 className="font-medium text-fg">No cover letters yet</h3>
        <p className="mt-1 text-sm text-muted">
          Tailor a cover letter from a resume and a saved job.
        </p>
        <Link
          href="/jobs"
          className="mt-4 rounded-md px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
          style={{ background: "var(--primary)" }}
        >
          Browse jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((cl) => (
        <CoverLetterCard key={cl.id} coverLetter={cl} />
      ))}
    </div>
  );
}
