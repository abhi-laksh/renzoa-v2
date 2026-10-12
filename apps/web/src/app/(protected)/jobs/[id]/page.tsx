import Link from "next/link";
import { JobDetailClient } from "@/features/jobs/components/JobDetailClient";
import { HEAD } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6">
        <Link
          href="/jobs"
          className="mb-4 inline-block text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]"
        >
          ← Back to jobs
        </Link>
        <h1 className={`${HEAD} text-3xl`}>Job detail</h1>
      </div>
      <JobDetailClient jobId={id} />
    </div>
  );
}
