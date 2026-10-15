import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Your resumes</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Upload a PDF to get started
          </p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-full bg-neutral-900 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700"
        >
          + New resume
        </Link>
      </div>
      <ResumeList />
    </main>
  );
}
