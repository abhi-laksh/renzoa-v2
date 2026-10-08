"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId: id });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="space-y-4">
          <div className="h-8 w-1/2 animate-pulse rounded bg-border/40" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-border/40" />
          <div className="h-64 animate-pulse rounded bg-border/40" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-8">
        <p className="text-sm text-red-600">
          {error?.message ?? "Job not found."}
        </p>
        <Link href="/jobs" className="mt-3 inline-block text-sm text-muted hover:text-fg">
          ← Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-muted hover:text-fg">
          ← Jobs
        </Link>
      </div>
      <JobDetailView job={job} />
    </div>
  );
}
