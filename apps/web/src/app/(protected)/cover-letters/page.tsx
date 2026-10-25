import Link from "next/link";
import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Cover Letters</h1>
          <p className="mt-1 text-sm text-[#7a6553]">AI-generated cover letters tailored to each job.</p>
        </div>
        <Link
          href="/cover-letters/new"
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90"
        >
          + Generate
        </Link>
      </div>
      <CoverLetterList />
    </div>
  );
}
