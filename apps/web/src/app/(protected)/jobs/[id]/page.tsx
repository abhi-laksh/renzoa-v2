import Link from "next/link";
import { JobDetailView } from "@/features/jobs/job-detail-view";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Job — Renzoa",
};

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link
        href="/jobs"
        className="mb-6 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50 transition hover:text-[#2a1a10]/80"
      >
        ← All jobs
      </Link>

      <JobDetailView jobId={id} />
    </div>
  );
}
