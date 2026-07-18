import Link from "next/link";
import { JobForm } from "@/features/jobs/components/JobForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "New Job — Renzoa" };

export default function NewJobPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <Link href="/jobs" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Jobs
        </Link>
        <h1 className="mt-3 font-serif text-3xl tracking-tight text-[#2a1a10]">Add a job</h1>
        <p className="mt-1 text-sm text-[#2a1a10]/60">Paste the job description to get started.</p>
      </div>
      <JobForm />
    </div>
  );
}
