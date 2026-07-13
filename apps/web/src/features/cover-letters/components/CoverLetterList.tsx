"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterCard } from "./CoverLetterCard";

export function CoverLetterList() {
  const { data, isLoading, error } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-border/40" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600">Failed to load cover letters: {error.message}</p>;
  }

  if (!data?.length) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm text-muted">No cover letters yet.</p>
        <Link
          href="/cover-letters/new"
          className="mt-3 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
        >
          Generate your first
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((cl) => (
        <CoverLetterCard key={cl.id} coverLetter={cl} />
      ))}
    </div>
  );
}
