"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { CoverLetterCard } from "./CoverLetterCard";
import { CL_LABELS } from "../constants";

export function CoverLetterList() {
  const { data, isLoading, error } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-xl border animate-pulse"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600">Failed to load cover letters: {error.message}</p>;
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border p-10 text-center" style={{ borderColor: "var(--border)" }}>
        <p className="text-sm font-semibold">{CL_LABELS.emptyTitle}</p>
        <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
          {CL_LABELS.emptyBody}
        </p>
        <Link
          href="/cover-letters/new"
          className="mt-5 inline-block rounded-lg px-5 py-2 text-sm font-semibold"
          style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
        >
          {CL_LABELS.emptyCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((cl) => (
        <CoverLetterCard key={cl.id} cl={cl} />
      ))}
    </div>
  );
}
