import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link
        href="/jobs"
        className="mb-6 inline-block text-sm text-[--muted] hover:text-[--fg]"
      >
        ← Back to jobs
      </Link>
      <JobDetailView jobId={id} />
    </main>
  );
}
