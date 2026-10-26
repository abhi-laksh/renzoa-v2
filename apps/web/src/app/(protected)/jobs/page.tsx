import Link from "next/link";
import { HEAD, TINT } from "@/components/site/theme";
import { JobList } from "@/features/jobs/components/JobList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jobs — Renzoa",
};

export default function JobsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className={`${HEAD} text-3xl`}>Your jobs</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/55">
            Saved job descriptions. Each one can generate a tailored resume, cover letter, and more.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] shadow-md transition hover:translate-y-[-1px]"
          style={{ background: TINT }}
        >
          + Add job
        </Link>
      </div>

      <JobList />
    </main>
  );
}
