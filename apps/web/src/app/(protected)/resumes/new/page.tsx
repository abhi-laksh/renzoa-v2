import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Upload Resume — Renzoa",
};

export default function NewResumePage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link href="/resumes" className="text-sm text-neutral-500 hover:text-neutral-700">
          ← Back to resumes
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-neutral-900">Upload a resume</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Upload a PDF and we'll parse it into a structured format you can tailor for any job.
        </p>
      </div>
      <ResumeUploader />
    </main>
  );
}
