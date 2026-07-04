import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">Add a job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          Paste the job description and we&apos;ll tailor your resume to it.
        </p>
      </div>
      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-7">
        <JobForm />
      </div>
    </div>
  );
}
