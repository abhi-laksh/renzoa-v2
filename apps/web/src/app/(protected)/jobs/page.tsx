import Link from "next/link";
import { JobsList } from "@/features/jobs/jobs-list";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jobs — Renzoa",
};

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl italic text-[#2a1a10]">Saved jobs</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/55">
            Each saved job gives you a tailored resume, cover letter, and interview prep.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          + New job
        </Link>
      </div>

      <div className="mt-8">
        <JobsList />
      </div>
    </div>
  );
}
