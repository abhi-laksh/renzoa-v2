"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { JobCard } from "./job-card";
import { TINT } from "@/components/site/theme";

export function JobsList() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data, isLoading, isError } = trpc.jobs.list.useQuery({ limit: 50 });

  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#2a1a10]/6" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700">
        Failed to load jobs. Please try again.
      </div>
    );
  }

  if (!data?.items.length) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#2a1a10]/15 bg-white/40 px-6 py-16 text-center">
        <div className="font-serif text-2xl italic text-[#2a1a10]/40">No jobs yet.</div>
        <p className="mt-2 text-sm text-[#2a1a10]/50">
          Save a job description and Renzoa can tailor your resume and generate a cover letter for it.
        </p>
        <button
          onClick={() => router.push("/jobs/new")}
          className="mt-6 rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc] transition hover:opacity-90"
          style={{ background: TINT }}
        >
          Add your first job →
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.items.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onDelete={(id) => deleteMut.mutate({ jobId: id })}
          isDeleting={deleteMut.isPending && deleteMut.variables?.jobId === job.id}
        />
      ))}
    </div>
  );
}
