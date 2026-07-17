import Link from "next/link";
import { TINT } from "@/components/site/theme";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
            Your Resumes
          </h1>
          <p className="mt-1 text-sm text-[#2a1a10]/50">
            Upload a PDF or import from LinkedIn to get started.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:-translate-y-0.5"
          style={{ background: TINT }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New resume
        </Link>
      </div>

      <ResumeList />
    </div>
  );
}
