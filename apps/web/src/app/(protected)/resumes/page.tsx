"use client";

import Link from "next/link";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-[#2a1a10]">Resumes</h1>
        <Link
          href="/profile"
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517]"
        >
          Import from LinkedIn
        </Link>
      </div>

      <div className="mt-8 rounded-2xl border border-dashed border-[#d9c9ad] bg-[#fdf8ec] p-12 text-center">
        <p className="font-serif text-xl italic text-[#7a6553]">No resumes yet.</p>
        <p className="mt-2 text-sm text-[#7a6553]">
          Import your LinkedIn profile to get started — we&apos;ll build a structured resume for you.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/profile"
            className="rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-medium text-[#fdf8ec]"
          >
            Import from LinkedIn
          </Link>
        </div>
      </div>
    </div>
  );
}
