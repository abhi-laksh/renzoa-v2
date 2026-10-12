import Link from "next/link";
import { ResumeUploaderClient } from "@/features/resumes/components/ResumeUploaderClient";
import { HEAD } from "@/components/site/theme";

export const dynamic = "force-dynamic";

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
        <h1 className={`${HEAD} text-3xl`}>Upload a resume</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Upload a PDF and we&apos;ll parse it into a structured resume.
        </p>
      </div>
      <ResumeUploaderClient />
    </div>
  );
}
