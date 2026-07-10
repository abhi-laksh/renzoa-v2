import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <Link href="/resumes" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Resumes
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-[#2a1a10]">Upload resume</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Upload your resume PDF and we'll parse it into a structured format.
        </p>
      </div>
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <ResumeUploader />
      </div>
    </div>
  );
}
