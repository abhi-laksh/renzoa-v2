import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-2 text-2xl font-semibold text-fg">Add job</h1>
      <p className="mb-8 text-sm text-muted">
        Paste a job description to generate a tailored cover letter, resume, or interview prep.
      </p>
      <JobForm />
    </div>
  );
}
