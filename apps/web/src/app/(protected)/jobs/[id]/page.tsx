import Link from "next/link";
import { HEAD } from "@/components/site/theme";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Job — Renzoa",
};

interface JobPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobPage({ params }: JobPageProps) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/jobs"
        className="mb-6 inline-block text-xs text-[#2a1a10]/50 hover:text-[#2a1a10] transition"
      >
        ← Back to jobs
      </Link>

      <JobDetailView jobId={id} />
    </main>
  );
}
