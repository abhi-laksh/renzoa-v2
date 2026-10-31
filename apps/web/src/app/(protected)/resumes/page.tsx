import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Resumes — Renzoa",
};

export default function ResumesPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Your resumes</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Upload a PDF and we&apos;ll tailor it to any job.
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white hover:bg-[#5a3825]/90"
        >
          + New resume
        </Link>
      </div>
      <ResumeList />
    </main>
  );
}
