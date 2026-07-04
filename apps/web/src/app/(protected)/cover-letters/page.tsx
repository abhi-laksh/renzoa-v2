import Link from "next/link";
import { TINT } from "@/components/site/theme";
import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Cover Letters</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            AI-tailored cover letters for each role you apply to.
          </p>
        </div>
        <Link
          href="/cover-letters/new"
          className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + Generate
        </Link>
      </div>

      <CoverLetterList />
    </div>
  );
}
