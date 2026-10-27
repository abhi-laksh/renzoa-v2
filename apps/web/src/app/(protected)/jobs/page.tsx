import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jobs — Renzoa",
};

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-[var(--fg)]">Jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-fg)] transition hover:opacity-90"
        >
          + Add job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
