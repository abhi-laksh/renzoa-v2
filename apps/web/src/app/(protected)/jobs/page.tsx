import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Jobs</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">
            Save job descriptions to tailor your resume and cover letter.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90"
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
