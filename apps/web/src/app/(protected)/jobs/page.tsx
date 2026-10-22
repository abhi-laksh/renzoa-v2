import Link from "next/link";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
            Saved jobs
          </h1>
          <p className="mt-1 text-sm text-[#2a1a10]/55">
            Your saved job descriptions — each one is a target for tailoring.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          + Add job
        </Link>
      </div>

      <JobList />
    </div>
  );
}