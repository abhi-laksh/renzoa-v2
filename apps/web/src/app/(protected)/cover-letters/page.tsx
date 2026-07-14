"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import dayjs from "dayjs";

export default function CoverLettersPage() {
  const { data: coverLetters, isLoading } = trpc.coverLetter.list.useQuery();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">Cover Letters</h1>
          <p className="mt-1 text-sm text-[#7a6553]">
            AI-tailored cover letters for each application.
          </p>
        </div>
        <Link
          href="/resumes"
          className="rounded-full border border-[#d9c9ad] px-5 py-2.5 text-sm text-[#7a6553] hover:bg-[#e9dcc1] transition"
        >
          Generate from resume →
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {isLoading && (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#e9dcc1]" />
            ))}
          </>
        )}

        {!isLoading && (!coverLetters || coverLetters.length === 0) && (
          <div className="rounded-2xl border border-dashed border-[#d9c9ad] bg-white/40 py-16 text-center">
            <div className="font-mono text-xs uppercase tracking-widest text-[#7a6553]">No cover letters yet</div>
            <p className="mt-2 text-sm text-[#7a6553]">
              Open a resume, pick a job, and generate a cover letter.
            </p>
            <Link
              href="/resumes"
              className="mt-5 inline-block rounded-full px-5 py-2.5 text-sm font-semibold text-[#fdf8ec]"
              style={{ background: TINT }}
            >
              Go to resumes
            </Link>
          </div>
        )}

        {coverLetters?.map((cl) => (
          <Link
            key={cl.id}
            href={`/cover-letters/${cl.id}`}
            className="flex items-start justify-between rounded-2xl border border-[#d9c9ad] bg-white/70 p-5 transition hover:bg-white hover:shadow-sm"
          >
            <div className="min-w-0">
              <div className="truncate font-medium text-[#2a1a10]">
                Cover Letter · {cl.tone}
              </div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-[#7a6553]">
                {dayjs(cl.createdAt).format("MMM D, YYYY")}
              </div>
              {cl.body && (
                <p className="mt-2 line-clamp-2 text-xs text-[#7a6553]">{cl.body.slice(0, 180)}…</p>
              )}
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-1 ml-4 shrink-0 text-[#c8b89a]" aria-hidden>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
