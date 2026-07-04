"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { ResumeCard } from "./ResumeCard";

export function ResumeList() {
  const { data, isLoading, error } = trpc.resume.list.useQuery({ limit: 50 });

  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-[#2a1a10]/8" />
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

  if (!data?.items.length) {
    return (
      <div className="rounded-xl border border-dashed border-[#d9c9ad] bg-[#fbf6ea]/60 py-16 text-center">
        <p className="font-serif text-xl italic text-[#2a1a10]">No resumes yet.</p>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          Upload a PDF or import your LinkedIn profile to create your first resume.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/resumes/new"
            className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
            style={{ background: TINT }}
          >
            Upload PDF →
          </Link>
          <Link
            href="/resumes/new"
            className="rounded-full border border-[#d9c9ad] px-6 py-2.5 text-sm text-[#2a1a10]/70 transition hover:border-[#5a3825]/40 hover:text-[#2a1a10]"
          >
            Import from LinkedIn
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {data.items.map((resume) => (
        <ResumeCard key={resume.id} resume={resume} />
      ))}
    </div>
  );
}
