import Link from "next/link";
import { TINT } from "@/components/site/theme";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Jobs</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Save job descriptions to tailor resumes and cover letters.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
          style={{ background: TINT }}
        >
          + Add job
        </Link>
      </div>

      <div className="mt-8">
        <JobList />
      </div>
    </div>
  );
}
