import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Resumes</h1>
          <p className="mt-1 text-sm text-muted">
            Upload PDFs or import from LinkedIn. Tailor against any saved job.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-md px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
          style={{ background: "var(--primary)" }}
        >
          + Add resume
        </Link>
      </div>
      <ResumeList />
    </div>
  );
}
