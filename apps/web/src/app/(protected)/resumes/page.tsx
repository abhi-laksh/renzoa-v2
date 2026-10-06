import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your resumes — Renzoa",
};

export default function ResumesPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-neutral-900">Your resumes</h1>
        <Link
          href="/resumes/new"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
        >
          + New resume
        </Link>
      </div>
      <div className="mt-8">
        <ResumeList />
      </div>
    </main>
  );
}
