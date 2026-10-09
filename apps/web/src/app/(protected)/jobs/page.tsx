import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#2a1a10]">Jobs</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Saved job descriptions for tailoring.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: "#5a3825" }}
        >
          + Add job
        </Link>
      </div>
      <JobList />
    </div>
  );
}
