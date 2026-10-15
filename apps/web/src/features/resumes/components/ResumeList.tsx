"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data: resumes, isLoading } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-xl border border-neutral-200 bg-neutral-100"
          />
        ))}
      </div>
    );
  }

  if (!resumes || resumes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
        <p className="text-sm font-medium text-neutral-700">No resumes yet</p>
        <p className="mt-1 text-xs text-neutral-500">
          Upload your first resume to get started
        </p>
        <Link
          href="/resumes/new"
          className="mt-4 inline-flex rounded-full bg-neutral-900 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700"
        >
          Upload resume
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {resumes.map((resume) => (
        <ResumeCard
          key={resume.id}
          id={resume.id}
          uploadId={resume.uploadId}
          parseStatus={resume.parseStatus}
          title={resume.title}
          createdAt={resume.createdAt}
        />
      ))}
    </div>
  );
}
