"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";

export function QaList() {
  const { data, isLoading, error } = trpc.interviewQa.list.useQuery({});

  if (isLoading) {
    return (
      <div className="mt-8 space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-[#fdf8ec]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load Q&A sets: {error.message}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="mt-8 rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-8 text-center">
        <p className="font-serif text-lg italic text-[#7a6553]">No Q&A sets yet.</p>
        <p className="mt-2 text-sm text-[#7a6553]">
          Generate interview questions tailored to a resume + job posting.
        </p>
        <Link
          href="/interview-qa/new"
          className="mt-4 inline-block rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
        >
          Generate interview Q&A
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {data.map((qa) => (
        <Link
          key={qa.id}
          href={`/interview-qa/${qa.id}`}
          className="flex items-center justify-between rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] px-5 py-4 transition hover:border-[#5a3825]/50 hover:shadow-sm"
        >
          <div>
            <p className="font-medium capitalize text-[#2a1a10]">{qa.strategy} questions</p>
            <p className="mt-0.5 text-sm text-[#7a6553]">{qa.itemCount} questions</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#7a6553]">
              {new Date(qa.createdAt).toLocaleDateString()}
            </span>
            <svg className="text-[#c89a6a]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </Link>
      ))}
    </div>
  );
}
