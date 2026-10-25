import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Add job</h1>
        <p className="mt-1 text-sm text-[#7a6553]">
          Paste a job description. Renzoa will use it to tailor your resume and cover letter.
        </p>
      </div>
      <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-6">
        <JobForm />
      </div>
    </div>
  );
}
