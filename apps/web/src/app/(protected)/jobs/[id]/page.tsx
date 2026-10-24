import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-neutral-500 hover:text-neutral-700">
          ← Back to jobs
        </Link>
      </div>
      <JobDetailView jobId={id} />
    </main>
  );
}
