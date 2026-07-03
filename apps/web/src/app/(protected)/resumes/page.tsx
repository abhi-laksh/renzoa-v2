import Link from "next/link";
import { TINT } from "@/components/site/theme";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Resumes</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/60">Upload, parse, and tailor your resume to any job.</p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
          style={{ background: TINT }}
        >
          + New resume
        </Link>
      </div>

      <div className="mt-8">
        <ResumeList />
      </div>
    </div>
  );
}
