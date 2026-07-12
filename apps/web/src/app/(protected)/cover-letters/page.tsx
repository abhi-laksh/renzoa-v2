import Link from "next/link";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cover Letters — Renzoa",
};

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-2xl italic text-[#2a1a10]">Cover letters</h1>
      <p className="mt-1 text-sm text-[#2a1a10]/55">
        Generate tailored cover letters from your resume and a saved job.
      </p>

      <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-[#2a1a10]/15 bg-white/40 px-6 py-16 text-center">
        <div className="font-serif text-2xl italic text-[#2a1a10]/40">No cover letters yet.</div>
        <p className="mt-2 max-w-sm text-sm text-[#2a1a10]/50">
          Save a job description first, then generate a matching cover letter from your resume.
        </p>
        <Link
          href="/jobs/new"
          className="mt-6 rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          Save a job first →
        </Link>
      </div>
    </div>
  );
}
