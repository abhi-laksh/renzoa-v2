"use client";

import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

function CoverLetterList() {
  const { data, isLoading, error } = trpc.coverLetter.list.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#2a1a10]/5" />)}
      </div>
    );
  }

  if (error) return <p className="text-sm text-red-600">Failed to load: {error.message}</p>;

  if (!data?.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#2a1a10]/20 py-16 text-center">
        <div>
          <p className="font-medium text-[#2a1a10]">No cover letters yet</p>
          <p className="mt-1 text-sm text-[#2a1a10]/50">
            Tailor a resume to a job to generate a cover letter.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((cl) => (
        <div
          key={cl.id}
          className="flex items-center justify-between gap-4 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 shadow-sm"
        >
          <div>
            <p className="font-medium text-[#2a1a10]">{cl.id}</p>
            <p className="text-xs text-[#2a1a10]/40">{new Date(cl.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
          Cover Letters
        </h1>
        <p className="mt-1 text-sm text-[#2a1a10]/50">
          Generated cover letters appear here after tailoring a resume to a job.
        </p>
      </div>
      <CoverLetterList />
    </div>
  );
}
