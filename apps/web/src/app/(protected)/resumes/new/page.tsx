import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Upload Resume — Renzoa",
};

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="mb-4 inline-block text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]"
        >
          ← Back to resumes
        </Link>
        <h1 className="text-2xl font-semibold text-[#2a1a10]">Upload a resume</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Upload a PDF and we'll parse it into a structured resume.
        </p>
      </div>
      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-8 shadow-sm">
        <ResumeUploader />
      </div>
    </div>
  );
}
