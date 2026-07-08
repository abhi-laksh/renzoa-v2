import Link from "next/link";
import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">Cover Letters</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            AI-tailored cover letters generated from your resume and job descriptions
          </p>
        </div>
        <Link
          href="/cover-letters/new"
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90"
        >
          + Generate
        </Link>
      </div>
      <CoverLetterList />
    </div>
  );
}
