import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Jobs</h1>
          <p className="mt-1 text-sm text-muted">
            Save job descriptions to tailor your resume, cover letters, and interview prep.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-md px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90"
          style={{ background: "var(--primary)" }}
        >
          + Add job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
