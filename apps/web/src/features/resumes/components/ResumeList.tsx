"use client";

import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data: resumes, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-neutral-100" />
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
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 py-16 text-center">
        <p className="text-sm text-neutral-500">No resumes yet.</p>
        <p className="mt-1 text-sm text-neutral-400">Upload a PDF to get started.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {resumes.map((r) => (
        <ResumeCard key={r.id} resume={r} />
      ))}
    </div>
  );
}
