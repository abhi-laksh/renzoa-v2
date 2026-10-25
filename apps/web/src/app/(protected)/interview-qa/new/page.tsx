import { Suspense } from "react";
import { QaGenerateForm } from "@/features/interview-qa/components/QaGenerateForm";

export const dynamic = "force-dynamic";

export default function NewQaPage() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Generate interview Q&A</h1>
        <p className="mt-1 text-sm text-[#7a6553]">
          Pick a resume, a job, and a question style. Renzoa will generate likely interview questions.
        </p>
      </div>
      <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-6">
        <Suspense>
          <QaGenerateForm />
        </Suspense>
      </div>
    </div>
  );
}
