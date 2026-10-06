"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = trpc.jobs.get.useQuery({ jobId: id });

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <div className="mb-8">
        <Link
          href="/jobs"
          className="text-sm text-neutral-500 hover:text-neutral-800"
        >
          ← Jobs
        </Link>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-neutral-100" />
          <div className="h-4 w-48 animate-pulse rounded bg-neutral-100" />
          <div className="mt-6 h-48 animate-pulse rounded-xl bg-neutral-100" />
        </div>
      )}

      {isError && (
        <p className="text-sm text-red-600">Failed to load job. It may have been deleted.</p>
      )}

      {data && <JobDetailView job={data} />}
    </main>
  );
}
