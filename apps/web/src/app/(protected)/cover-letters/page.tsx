"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";

export default function CoverLettersPage() {
  const { data: letters, isLoading, error } = trpc.coverLetter.list.useQuery();

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-[#2a1a10]">Cover Letters</h1>
        <Link
          href="/cover-letters/new"
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517]"
        >
          + Generate
        </Link>
      </div>

      <div className="mt-8">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-[#e9dcc1]" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Failed to load cover letters: {error.message}
          </div>
        )}

        {letters && letters.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d9c9ad] bg-[#fdf8ec] p-12 text-center">
            <p className="font-serif text-xl italic text-[#7a6553]">No cover letters yet.</p>
            <p className="mt-2 text-sm text-[#7a6553]">
              Generate a tailored cover letter from a resume and job description.
            </p>
            <Link
              href="/cover-letters/new"
              className="mt-6 inline-block rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-medium text-[#fdf8ec]"
            >
              Generate one now
            </Link>
          </div>
        )}

        {letters && letters.length > 0 && (
          <div className="space-y-3">
            {letters.map((cl) => (
              <Link
                key={cl.id}
                href={`/cover-letters/${cl.id}`}
                className="block rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5 transition hover:border-[#5a3825]/40 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold capitalize text-[#2a1a10]">
                      {cl.tone} tone
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-[#7a6553]">
                      Strategy: {cl.strategy}
                    </div>
                  </div>
                  <div className="shrink-0 font-mono text-xs text-[#7a6553]">
                    {dayjs(cl.createdAt).format("MMM D, YYYY")}
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-[#7a6553]">{cl.body}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
