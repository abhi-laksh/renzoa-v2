"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-border/40" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        Failed to load resumes. Please try again.
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
        <div className="mb-3 text-4xl">📄</div>
        <h3 className="font-medium text-fg">No resumes yet</h3>
        <p className="mt-1 text-sm text-muted">
          Upload a PDF or import from LinkedIn to get started.
        </p>
        <Link
          href="/resumes/new"
          className="mt-4 rounded-md px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
          style={{ background: "var(--primary)" }}
        >
          Add your resume
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((resume) => (
        <ResumeCard key={resume.id} resume={resume} />
      ))}
    </div>
  );
}
