import Link from "next/link";
import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cover Letters — Renzoa" };

export default function CoverLettersPage() {
  return (
    <div className="max-w-5xl">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">Cover Letters</h1>
        <Link
          href="/cover-letters/new"
          className="rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white hover:bg-[#5a3825]/85"
        >
          + Generate new
        </Link>
      </div>
      <CoverLetterList />
    </div>
  );
}
