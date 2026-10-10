"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data, isLoading, error } = trpc.resume.list.useQuery(undefined, {
    refetchInterval: (query) => {
      const items = query.state.data;
      if (!items) return false;
      const hasProcessing = items.some(
        (r) => r.parseStatus !== "complete" && r.parseStatus !== "partial",
      );
      return hasProcessing ? 4000 : false;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-xl bg-[var(--border)]"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error.message}
      </p>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] px-6 py-12 text-center">
        <p className="text-sm text-[var(--muted)]">No resumes yet.</p>
        <p className="mt-1 text-sm text-[var(--muted)]">Upload a PDF resume to begin.</p>
        <Link
          href="/resumes/new"
          className="mt-4 inline-block rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
        >
          Upload your resume
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((r) => (
        <ResumeCard
          key={r.id}
          id={r.id}
          name={r.name}
          headline={r.headline}
          parseStatus={r.parseStatus}
          updatedAt={r.updatedAt}
        />
      ))}
    </div>
  );
}
