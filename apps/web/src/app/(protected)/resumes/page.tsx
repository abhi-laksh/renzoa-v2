import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
            Your resumes
          </h1>
          <p className="mt-1 text-sm text-[#2a1a10]/55">
            Upload a PDF to parse your resume, then tailor it to any job.
          </p>
        </div>
        <Link
          href="/upload"
          className="rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc]"
          style={{ background: "#5a3825" }}
        >
          + Upload PDF
        </Link>
      </div>

      <ResumeList />
    </div>
  );
}