import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Saved jobs</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Your saved job descriptions used for tailoring.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-black/85"
        >
          + Add job
        </Link>
      </div>
      <JobList />
    </main>
  );
}
