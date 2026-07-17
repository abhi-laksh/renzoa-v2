import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="inline-flex items-center gap-1 text-sm text-[#2a1a10]/50 hover:text-[#2a1a10] transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back to resumes
        </Link>
        <h1 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
          Upload a Resume
        </h1>
        <p className="mt-1 text-sm text-[#2a1a10]/50">
          Upload your existing PDF resume. We'll parse it and let you tailor it to any job.
        </p>
      </div>

      <ResumeUploader />
    </div>
  );
}
