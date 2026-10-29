import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link
          href="/jobs"
          className="text-xs text-[var(--muted)] hover:text-[var(--fg)] transition"
        >
          ← Back to jobs
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-[var(--fg)]">Job detail</h1>
      </div>
      <JobDetailView jobId={id} />
    </div>
  );
}
