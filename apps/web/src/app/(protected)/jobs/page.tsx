import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jobs — Renzoa",
};

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">Jobs</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Save job descriptions to tailor your resume.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-4 py-2 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + Add job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
