"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data, isLoading, error } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-neutral-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">Failed to load resumes. Please refresh.</p>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-neutral-200 py-16 text-center">
        <p className="text-sm text-neutral-500">No resumes yet.</p>
        <Link
          href="/resumes/new"
          className="rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white hover:bg-[#5a3825]/90"
        >
          Upload your first resume
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {data.map((r) => (
        <ResumeCard
          key={r.id}
          id={r.id}
          name={r.name}
          title={r.title}
          parseStatus={r.parseStatus}
          createdAt={r.createdAt}
        />
      ))}
    </div>
  );
}
