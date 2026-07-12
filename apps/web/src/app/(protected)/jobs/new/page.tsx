import { JobForm } from "@/features/jobs/job-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "New Job — Renzoa",
};

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-2xl italic text-[#2a1a10]">Save a job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/55">
          Paste the job description and Renzoa can tailor your resume and write a cover letter for it.
        </p>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/50 px-7 py-7 backdrop-blur">
        <JobForm />
      </div>
    </div>
  );
}
