import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Upload Resume — Renzoa",
};

export default function NewResumePage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="text-sm text-neutral-500 hover:text-neutral-900"
        >
          ← Back to resumes
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-neutral-900">
          Upload your resume
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          We&apos;ll parse it and tailor it to any job in seconds.
        </p>
      </div>
      <ResumeUploader />
    </main>
  );
}
