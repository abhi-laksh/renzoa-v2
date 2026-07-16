import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[--fg]">Jobs</h1>
          <p className="mt-1 text-sm text-[--muted]">
            Saved job descriptions you&apos;re targeting.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="inline-flex items-center rounded-lg bg-[--primary] px-4 py-2 text-sm font-medium text-[--primary-fg] transition hover:opacity-90"
        >
          + Add job
        </Link>
      </div>
      <JobList />
    </main>
  );
}
