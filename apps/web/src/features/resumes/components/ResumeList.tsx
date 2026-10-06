"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data: resumes, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-xl border border-neutral-200 bg-neutral-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">Failed to load resumes. Please refresh.</p>
    );
  }

  if (!resumes?.length) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 p-10 text-center">
        <p className="text-sm font-medium text-neutral-700">No resumes yet</p>
        <p className="mt-1 text-xs text-neutral-500">Upload a PDF to get started</p>
        <Link
          href="/resumes/new"
          className="mt-4 inline-flex items-center rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700 transition"
        >
          Upload resume
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {resumes.map((r) => (
        <ResumeCard
          key={r.id}
          id={r.id}
          title={r.title}
          parseStatus={r.parseStatus}
          createdAt={r.createdAt}
        />
      ))}
    </div>
  );
}
