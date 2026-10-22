import { Suspense } from "react";
import Link from "next/link";
import { GenerateCoverLetterForm } from "@/features/cover-letters/components/GenerateCoverLetterForm";

export const dynamic = "force-dynamic";

export default function NewCoverLetterPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link href="/cover-letters" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Back to cover letters
        </Link>
        <h1 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
          Generate a cover letter
        </h1>
        <p className="mt-1 text-sm text-[#2a1a10]/55">
          Pick a resume, a job, and a tone. We&apos;ll do the rest.
        </p>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/70 p-7 shadow-sm">
        <Suspense>
          <GenerateCoverLetterForm />
        </Suspense>
      </div>
    </div>
  );
}