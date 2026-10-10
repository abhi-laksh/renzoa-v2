import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="text-sm text-[var(--muted)] hover:text-[var(--fg)]"
        >
          ← Back to jobs
        </Link>
      </div>

      <JobDetailView jobId={id} />
    </main>
  );
}
