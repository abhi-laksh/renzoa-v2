import Link from "next/link";
import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
            Cover letters
          </h1>
          <p className="mt-1 text-sm text-[#2a1a10]/55">
            AI-generated cover letters tailored to specific job descriptions.
          </p>
        </div>
        <Link
          href="/cover-letters/new"
          className="rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          + Generate
        </Link>
      </div>

      <CoverLetterList />
    </div>
  );
}