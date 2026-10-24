import Link from "next/link";
import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Cover letters</h1>
          <p className="mt-1 text-sm text-neutral-500">
            AI-generated cover letters tailored to your saved jobs.
          </p>
        </div>
        <Link
          href="/cover-letters/new"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
        >
          + Generate
        </Link>
      </div>
      <div className="mt-8">
        <CoverLetterList />
      </div>
    </main>
  );
}
