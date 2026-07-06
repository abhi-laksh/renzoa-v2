"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { JobForm } from "@/features/jobs/components/JobForm";
import { JOBS_COPY } from "@/features/jobs/constants";
import type { JobFormValues } from "@/features/jobs/lib/job.schema";

export default function NewJobPage() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const createJob = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${jobId}`);
    },
  });

  function handleSubmit(values: JobFormValues) {
    createJob.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <Link href="/jobs" className="mb-4 inline-block text-sm text-[#7a6553] hover:text-[#5a3825]">
          ← Back to jobs
        </Link>
        <h1 className="text-2xl font-semibold text-[#2a1a10]">{JOBS_COPY.newJobTitle}</h1>
      </div>

      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fdf8ec] p-6 shadow-sm">
        <JobForm
          onSubmit={handleSubmit}
          isPending={createJob.isPending}
          error={createJob.error?.message ?? null}
          submitLabel={JOBS_COPY.createButton}
        />
      </div>
    </div>
  );
}
