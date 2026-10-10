import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";
import { UploadStatusBanner } from "@/features/resumes/components/UploadStatusBanner";

export const dynamic = "force-dynamic";

interface ResumesPageProps {
  searchParams: Promise<{ uploadId?: string }>;
}

export default async function ResumesPage({ searchParams }: ResumesPageProps) {
  const { uploadId } = await searchParams;

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">Resumes</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Your resume library. Upload a PDF to get started.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
        >
          + Upload resume
        </Link>
      </div>

      {uploadId && <UploadStatusBanner uploadId={uploadId} />}

      <ResumeList />

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <Link href="/jobs" className="text-sm text-[var(--muted)] hover:text-[var(--fg)]">
          View saved jobs →
        </Link>
      </div>
    </main>
  );
}
