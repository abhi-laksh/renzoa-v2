import Link from "next/link";
import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cover Letters — Renzoa",
};

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold font-serif">Cover Letters</h1>
        <Link
          href="/cover-letters/new"
          className="rounded-lg px-4 py-2 text-sm font-semibold transition hover:opacity-90"
          style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
        >
          + New cover letter
        </Link>
      </div>
      <CoverLetterList />
    </div>
  );
}
