import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Saved jobs</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Job descriptions used as input for tailoring, cover letters, and Q&amp;A.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
        >
          + New job
        </Link>
      </div>
      <div className="mt-8">
        <JobList />
      </div>
    </main>
  );
}
