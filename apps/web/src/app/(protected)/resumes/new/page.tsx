import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to resumes
        </Link>
        <h1 className="text-2xl font-semibold text-[var(--fg)]">Add resume</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Upload a PDF to parse, or sync from LinkedIn.
        </p>
      </div>

      <div className="space-y-6">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="mb-1 text-base font-semibold text-[var(--fg)]">Upload PDF</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">
            Upload your resume as a PDF. We&apos;ll parse it automatically.
          </p>
          <ResumeUploader />
        </section>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--border)]" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[var(--bg)] px-3 text-sm text-[var(--muted)]">or</span>
          </div>
        </div>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="mb-1 text-base font-semibold text-[var(--fg)]">Sync from LinkedIn</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">
            Import your LinkedIn profile to build a resume automatically.
          </p>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--border)]/40"
          >
            Go to Profile → LinkedIn sync
          </Link>
        </section>
      </div>
    </div>
  );
}
