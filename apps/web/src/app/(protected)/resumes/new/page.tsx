import Link from "next/link";
import { ResumeUploader } from "@/features/resumes/components/ResumeUploader";
import { RESUMES_LABELS } from "@/features/resumes/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Upload resume — Renzoa",
};

export default function NewResumePage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <div className="mb-8">
        <Link
          href="/resumes"
          className="text-sm text-neutral-500 hover:text-neutral-800"
        >
          ← Resumes
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-neutral-900">
          {RESUMES_LABELS.uploadTitle}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {RESUMES_LABELS.uploadSubtitle}
        </p>
      </div>
      <ResumeUploader />
    </main>
  );
}
