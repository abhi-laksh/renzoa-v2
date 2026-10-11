import type { Metadata } from "next";
import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const metadata: Metadata = {
  title: "Upload Resume",
};

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/resumes" className="text-sm text-[#5a3825] hover:underline">
        Back to resumes
      </Link>
      <h1 className="mt-3 font-serif text-3xl tracking-tight">Upload Resume</h1>
      <p className="mt-1 mb-8 text-sm text-[#2a1a10]/65">
        Upload a PDF and we will extract it into an editable resume.
      </p>
      <ResumeUploader />
    </div>
  );
}
