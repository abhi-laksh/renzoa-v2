import { Suspense } from "react";
import { CoverLetterGenerateForm } from "@/features/cover-letters/components/CoverLetterGenerateForm";

export const dynamic = "force-dynamic";

export default function NewCoverLetterPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <h1 className="mb-2 text-2xl font-semibold text-fg">Generate cover letter</h1>
      <p className="mb-8 text-sm text-muted">
        Pick a resume and job, choose a tone, and we&apos;ll draft a tailored cover letter.
      </p>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-border/40" />}>
        <CoverLetterGenerateForm />
      </Suspense>
    </div>
  );
}
