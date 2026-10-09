import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#2a1a10]">Add job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Save a job description to tailor your resume against it.
        </p>
      </div>
      <div className="rounded-xl border border-[#2a1a10]/10 bg-white p-6">
        <JobForm />
      </div>
    </div>
  );
}
