"use client";

import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

export function DeleteJobButton({ jobId }: { jobId: string }) {
  const router = useRouter();
  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess: () => {
      router.push("/jobs");
      router.refresh();
    },
  });

  return (
    <button
      onClick={() => {
        if (confirm("Delete this job? This cannot be undone.")) {
          deleteJob.mutate({ jobId });
        }
      }}
      disabled={deleteJob.isPending}
      className="rounded-md border border-red-200 dark:border-red-900 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-50 transition-colors"
    >
      {deleteJob.isPending ? "Deleting…" : "Delete"}
    </button>
  );
}
