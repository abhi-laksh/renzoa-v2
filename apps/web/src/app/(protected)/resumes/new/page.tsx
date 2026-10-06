import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Upload resume — Renzoa",
};

export default function NewResumePage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link href="/resumes" className="text-sm text-neutral-500 hover:text-neutral-900 transition">
          ← Back to resumes
        </Link>
      </div>

      <h1 className="text-2xl font-semibold text-neutral-900">Upload your resume</h1>
      <p className="mt-2 text-sm text-neutral-600">
        We&apos;ll parse your PDF and create a structured resume you can tailor to any job.
      </p>

      <div className="mt-8">
        <ResumeUploader />
      </div>
    </main>
  );
}
