import Link from "next/link";
import { ResumeList } from "@/features/resumes/components/ResumeList";

export const dynamic = "force-dynamic";

export default function ResumesPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">Your resumes</h1>
        <Link
          href="/resumes/new"
          className="rounded-full bg-[#5a3825] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#5a3825]/85"
        >
          + Upload PDF
        </Link>
      </div>
      <p className="mt-2 text-sm text-[#2a1a10]/60">
        Upload a PDF to get started. Tailoring takes ~30 seconds.
      </p>
      <div className="mt-8">
        <ResumeList />
      </div>
    </main>
  );
}
