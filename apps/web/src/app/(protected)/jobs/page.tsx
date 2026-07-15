import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jobs — Renzoa",
};

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold font-serif">Jobs</h1>
        <Link
          href="/jobs/new"
          className="rounded-lg px-4 py-2 text-sm font-semibold transition hover:opacity-90"
          style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
        >
          + New job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
