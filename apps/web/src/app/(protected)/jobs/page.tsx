import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";
import { JOBS_LABELS } from "@/features/jobs/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jobs — Renzoa",
};

export default function JobsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-neutral-900">{JOBS_LABELS.pageTitle}</h1>
        <Link
          href="/jobs/new"
          className="rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#5a3825]/90"
        >
          {JOBS_LABELS.newJob}
        </Link>
      </div>
      <div className="mt-8">
        <JobList />
      </div>
    </main>
  );
}
