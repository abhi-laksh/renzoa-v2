import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Add a job</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Save the job description so it can be used for tailoring, cover letters, and interview prep.
      </p>
      <div className="mt-8">
        <JobForm />
      </div>
    </main>
  );
}
