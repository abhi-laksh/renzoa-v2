import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link
          href="/jobs"
          className="text-sm text-[var(--muted)] hover:text-[var(--fg)] transition"
        >
          ← Back to jobs
        </Link>
      </div>
      <JobDetailView jobId={id} />
    </div>
  );
}
