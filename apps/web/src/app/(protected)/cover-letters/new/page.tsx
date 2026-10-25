import { Suspense } from "react";
import { CoverLetterGenerateForm } from "@/features/cover-letters/components/CoverLetterGenerateForm";

export const dynamic = "force-dynamic";

export default function NewCoverLetterPage() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Generate cover letter</h1>
        <p className="mt-1 text-sm text-[#7a6553]">
          Pick a resume, a job, and a tone. Renzoa will write a tailored cover letter in seconds.
        </p>
      </div>
      <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-6">
        <Suspense>
          <CoverLetterGenerateForm />
        </Suspense>
      </div>
    </div>
  );
}
