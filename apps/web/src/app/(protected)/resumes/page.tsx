import Link from "next/link";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Resumes</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Upload a PDF or import from LinkedIn to get started.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + Add resume
        </Link>
      </div>

      <div className="mt-10 rounded-xl border border-dashed border-[#d9c9ad] bg-[#fbf6ea]/60 py-16 text-center">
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
            href="/profile"
            className="rounded-full border border-[#d9c9ad] px-6 py-2.5 text-sm text-[#2a1a10]/70 transition hover:border-[#5a3825]/40 hover:text-[#2a1a10]"
          >
            Import from LinkedIn
          </Link>
        </div>
      </div>
    </div>
  );
}
