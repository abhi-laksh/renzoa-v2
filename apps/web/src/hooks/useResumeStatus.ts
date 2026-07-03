"use client";

import { trpc } from "@/lib/trpc/client";

export function useResumeStatus(uploadId: string | null) {
  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId! },
    {
      enabled: !!uploadId,
      refetchInterval: (q) => {
        const status = q.state.data?.status;
        if (!status) return 2000;
        if (status === "parsed" || status === "failed" || status === "failed_to_enqueue") return false;
        return 2000;
      },
    },
  );

  return {
    status: query.data?.status ?? null,
    resumeId: query.data?.resumeId ?? null,
    isLoading: query.isLoading,
    isTerminal:
      query.data?.status === "parsed" ||
      query.data?.status === "failed" ||
      query.data?.status === "failed_to_enqueue",
  };
}
