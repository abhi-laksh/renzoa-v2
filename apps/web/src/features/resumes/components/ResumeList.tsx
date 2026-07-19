"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { RESUMES_LABELS } from "../constants";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data, isLoading, isError } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-red-600">Failed to load resumes. Please try again.</p>
    );
  }

  const items = data ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-200 px-8 py-16 text-center">
        <p className="text-sm font-medium text-neutral-700">{RESUMES_LABELS.emptyHeading}</p>
        <p className="mt-1 text-sm text-neutral-500">{RESUMES_LABELS.emptyBody}</p>
        <Link
          href="/resumes/new"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#5a3825]/90"
        >
          {RESUMES_LABELS.emptyAction}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((resume) => (
        <ResumeCard key={resume.id} resume={resume} />
      ))}
    </div>
  );
}
