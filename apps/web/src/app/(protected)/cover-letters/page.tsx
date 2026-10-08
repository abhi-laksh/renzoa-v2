import { CoverLetterList } from "@/features/cover-letters/components/CoverLetterList";

export const dynamic = "force-dynamic";

export default function CoverLettersPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-fg">Cover Letters</h1>
        <p className="mt-1 text-sm text-muted">
          AI-tailored cover letters generated from your resume and a job description.
        </p>
      </div>
      <CoverLetterList />
    </div>
  );
}
