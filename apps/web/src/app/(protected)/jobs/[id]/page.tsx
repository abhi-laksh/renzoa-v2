"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: job, isPending, error } = trpc.jobs.get.useQuery({ jobId: id });

  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#d9c9ad]/40" />
        <div className="h-4 w-40 animate-pulse rounded-lg bg-[#d9c9ad]/40" />
        <div className="h-64 animate-pulse rounded-xl bg-[#d9c9ad]/40" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl">
        <Link href="/jobs" className="mb-4 inline-block text-sm text-[#7a6553] hover:text-[#5a3825]">
          ← Back to jobs
        </Link>
        <p className="text-sm text-red-700">
          {error?.message ?? "Job not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/jobs" className="mb-6 inline-block text-sm text-[#7a6553] hover:text-[#5a3825]">
        ← Back to jobs
      </Link>
      <JobDetailView
        job={job}
        onDelete={() => deleteJob.mutate({ jobId: id })}
        isDeleting={deleteJob.isPending}
      />
    </div>
  );
}
