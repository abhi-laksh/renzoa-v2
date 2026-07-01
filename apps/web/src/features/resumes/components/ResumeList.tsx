"use client";

import { trpc } from "@/lib/trpc/client";
import { ResumeCard } from "./ResumeCard";
import Link from "next/link";
import { TINT } from "@/components/site/theme";

export function ResumeList() {
  const { data, isLoading, isError } = trpc.resume.list.useQuery();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        Failed to load resumes. Please try again.
      </p>
    );
  }

  if (!data?.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#2a1a10]/20 px-8 py-16 text-center">
        <div className="text-4xl">📄</div>
        <div>
          <p className="font-medium text-[#2a1a10]">No resumes yet</p>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Upload a PDF to get started.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="mt-2 rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          Upload your first resume
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {data.map((resume) => (
        <ResumeCard
          key={resume.id}
          id={resume.id}
          title={resume.title}
          parseStatus={resume.parseStatus}
          uploadId={resume.uploadId}
          createdAt={resume.createdAt}
        />
      ))}
    </div>
  );
}
