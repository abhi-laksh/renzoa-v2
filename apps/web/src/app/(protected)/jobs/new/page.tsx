import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "New Job — Renzoa",
};

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <Link href="/jobs" className="text-sm hover:underline" style={{ color: "var(--muted)" }}>
          ← Back to Jobs
        </Link>
        <h1 className="mt-3 text-2xl font-semibold font-serif">Save a job</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
          Paste a job description to generate a tailored cover letter and interview prep.
        </p>
      </div>
      <div
        className="rounded-xl border p-6"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <JobForm />
      </div>
    </div>
  );
}
