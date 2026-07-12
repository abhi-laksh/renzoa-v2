import Link from "next/link";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Resumes — Renzoa",
};

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl italic text-[#2a1a10]">Your resumes</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/55">
            Upload a PDF or import from LinkedIn to get started.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {/* Import from LinkedIn */}
        <Link
          href="/profile"
          className="flex items-start gap-4 rounded-2xl border border-[#2a1a10]/10 bg-white/50 px-6 py-5 transition hover:bg-white hover:shadow-sm"
        >
          <div
            className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl text-[#f5ecdc]"
            style={{ background: TINT }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
          </div>
          <div>
            <div className="font-medium text-[#2a1a10]">Import from LinkedIn</div>
            <p className="mt-0.5 text-sm text-[#2a1a10]/55">
              Paste your LinkedIn profile URL and Renzoa extracts your career history automatically.
            </p>
            <span
              className="mt-2 inline-block font-mono text-[10px] uppercase tracking-widest"
              style={{ color: TINT }}
            >
              Go to profile →
            </span>
          </div>
        </Link>

        {/* Upload PDF — coming soon */}
        <div className="flex items-start gap-4 rounded-2xl border border-dashed border-[#2a1a10]/15 bg-[#fbf6ea]/60 px-6 py-5">
          <div className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-[#2a1a10]/15 bg-white/70 text-[#2a1a10]/40">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div>
            <div className="font-medium text-[#2a1a10]/60">Upload PDF</div>
            <p className="mt-0.5 text-sm text-[#2a1a10]/40">
              PDF resume upload and AI parsing is coming soon.
            </p>
            <span className="mt-2 inline-block rounded-full bg-[#2a1a10]/8 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/40">
              Coming soon
            </span>
          </div>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-[#2a1a10]/8 bg-white/30 px-6 py-6">
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/40 mb-3">
          Once you have a resume
        </p>
        <div className="grid gap-3 sm:grid-cols-3 text-sm text-[#2a1a10]/70">
          <div className="flex items-start gap-2">
            <span style={{ color: TINT }}>01</span>
            <span>Save a job description under <Link href="/jobs" className="underline">Jobs</Link></span>
          </div>
          <div className="flex items-start gap-2">
            <span style={{ color: TINT }}>02</span>
            <span>Tailor your resume to the JD in seconds</span>
          </div>
          <div className="flex items-start gap-2">
            <span style={{ color: TINT }}>03</span>
            <span>Generate a matching cover letter &amp; interview Q&amp;A</span>
          </div>
        </div>
      </div>
    </div>
  );
}
