import { Suspense } from "react";
import Link from "next/link";
import { CoverLetterGenerateForm } from "@/features/cover-letters/components/CoverLetterGenerateForm";

export const dynamic = "force-dynamic";

export default function NewCoverLetterPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link href="/cover-letters" className="text-sm text-neutral-500 hover:text-neutral-700">
          ← Back to cover letters
        </Link>
      </div>
      <h1 className="text-2xl font-semibold text-neutral-900">Generate a cover letter</h1>
      <p className="mt-1 mb-8 text-sm text-neutral-500">
        Choose a resume and a saved job. Renzoa will write a tailored cover letter in seconds.
      </p>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-neutral-100" />}>
        <CoverLetterGenerateForm />
      </Suspense>
    </main>
  );
}
