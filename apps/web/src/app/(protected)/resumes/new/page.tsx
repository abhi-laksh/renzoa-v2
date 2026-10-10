import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          ← Back to resumes
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-[var(--fg)]">Upload resume</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Upload a PDF resume. We'll extract and structure it automatically.
        </p>
      </div>

      <ResumeUploader />
    </main>
  );
}
