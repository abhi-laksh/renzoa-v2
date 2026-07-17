"use client";

import { trpc } from "@/lib/trpc/client";

export function useResumeStatus(uploadId: string | null) {
  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId! },
    {
      enabled: !!uploadId,
      refetchInterval(query) {
        const status = query.state.data?.status;
        if (!status) return 2000;
        if (status === "parsed" || status === "failed" || status === "failed_to_enqueue") {
          return false;
        }
        return 2000;
      },
    },
  );

  return {
    status: query.data?.status ?? null,
    resumeId: query.data?.resumeId ?? null,
    error: query.data?.error ?? null,
    isLoading: query.isLoading,
  };
}
