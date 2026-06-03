"use client";

import { trpc } from "@/lib/trpc/client";

/**
 * Cursor-paginated list of jobs for the current user.
 * The API exposes `cursor` + `limit`; we surface a basic `useInfiniteQuery`-friendly
 * single-page hook plus a thin pagination helper.
 */
export function useJobsList(input?: { limit?: number; cursor?: string }) {
  return trpc.jobs.list.useQuery(
    { limit: input?.limit ?? 20, cursor: input?.cursor },
    {
      staleTime: 30_000,
    },
  );
}

export function useJob(jobId: string | undefined) {
  return trpc.jobs.get.useQuery(
    { jobId: jobId ?? "" },
    {
      enabled: Boolean(jobId),
      retry: (failureCount, error) => {
        const code = (error as { data?: { code?: string } } | null)?.data?.code;
        if (code === "NOT_FOUND" || code === "UNAUTHORIZED") return false;
        return failureCount < 2;
      },
    },
  );
}

export function useCreateJob() {
  const utils = trpc.useUtils();
  return trpc.jobs.create.useMutation({
    onSuccess: () => {
      void utils.jobs.list.invalidate();
    },
  });
}

export function useDeleteJob() {
  const utils = trpc.useUtils();
  return trpc.jobs.delete.useMutation({
    onSuccess: () => {
      void utils.jobs.list.invalidate();
    },
  });
}
