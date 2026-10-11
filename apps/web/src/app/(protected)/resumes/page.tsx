import type { Metadata } from "next";
import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Resumes",
};

export default function ResumesPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl tracking-tight">Your Resumes</h1>
          <p className="mt-1 text-sm text-[#2a1a10]/65">Manage, edit, and tailor your resumes.</p>
        </div>
        <Link
          href="/resumes/new"
          className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-medium text-[#f5ecdc] shadow-[0_12px_24px_-12px_rgba(90,56,37,0.6)] transition hover:bg-[#2a1a10]"
        >
          Upload Resume
        </Link>
      </div>
      <ResumeList />
    </div>
  );
}
