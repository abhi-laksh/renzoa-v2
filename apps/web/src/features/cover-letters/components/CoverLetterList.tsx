"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { CoverLetterCard } from "./CoverLetterCard";

export function CoverLetterList() {
  const { data, isLoading, error } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-[#2a1a10]/8" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error.message}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="rounded-xl border border-dashed border-[#d9c9ad] bg-[#fbf6ea]/60 py-16 text-center">
        <p className="font-serif text-xl italic text-[#2a1a10]">No cover letters yet.</p>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          Generate one from a job to get started.
        </p>
        <div className="mt-6">
          <Link
            href="/cover-letters/new"
            className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
            style={{ background: TINT }}
          >
            Generate cover letter →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {data.map((letter) => (
        <CoverLetterCard key={letter.id} letter={letter} />
      ))}
    </div>
  );
}
