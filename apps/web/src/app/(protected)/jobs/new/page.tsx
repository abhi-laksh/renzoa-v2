import Link from "next/link";
import { HEAD } from "@/components/site/theme";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Add job — Renzoa",
};

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="mb-4 inline-block text-xs text-[#2a1a10]/50 hover:text-[#2a1a10] transition"
        >
          ← Back to jobs
        </Link>
        <h1 className={`${HEAD} text-3xl`}>Add a job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/55">
          Paste the job description. Renzoa will use it to tailor your resume, write a cover letter, and prepare interview questions.
        </p>
      </div>

      <div className="rounded-3xl border border-[#2a1a10]/10 bg-white/55 p-8 backdrop-blur-sm">
        <JobForm />
      </div>
    </main>
  );
}
