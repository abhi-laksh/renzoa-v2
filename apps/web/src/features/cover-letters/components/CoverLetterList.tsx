"use client";

import { trpc } from "@/lib/trpc/client";
import { CoverLetterCard } from "./CoverLetterCard";
import Link from "next/link";

export function CoverLetterList() {
  const { data, isLoading, error } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-neutral-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-500">Failed to load cover letters: {error.message}</p>
    );
  }

  const items = data ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 py-16 text-center">
        <p className="text-neutral-500">No cover letters yet.</p>
        <Link
          href="/cover-letters/new"
          className="mt-4 inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
        >
          Generate your first cover letter
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((cl) => (
        <CoverLetterCard key={cl.id} coverLetter={cl} />
      ))}
    </div>
  );
}
