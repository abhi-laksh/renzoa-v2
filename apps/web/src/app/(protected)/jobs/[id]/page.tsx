import Link from "next/link";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export const dynamic = "force-dynamic";

export default function JobDetailPage({ params }: { params: { id: string } }) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <Link href="/jobs" className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors">
          ← Back to jobs
        </Link>
      </div>
      <JobDetailView jobId={params.id} />
    </main>
  );
}
