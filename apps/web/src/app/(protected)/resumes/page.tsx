import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";
import { RESUMES_LABELS } from "@/features/resumes/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Resumes — Renzoa",
};

export default function ResumesPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-neutral-900">{RESUMES_LABELS.pageTitle}</h1>
        <Link
          href="/resumes/new"
          className="rounded-full bg-[#5a3825] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#5a3825]/90"
        >
          {RESUMES_LABELS.newResume}
        </Link>
      </div>
      <div className="mt-8">
        <ResumeList />
      </div>
    </main>
  );
}
