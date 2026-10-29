import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--fg)]">Saved Jobs</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Paste job descriptions here — the AI features use them to tailor your content.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] hover:opacity-90 transition"
        >
          Add job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
