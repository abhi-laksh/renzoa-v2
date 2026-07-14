"use client";

import { trpc } from "@/lib/trpc/client";

const POLL_INTERVAL_MS = 2000;
const TERMINAL_STATUSES = new Set(["parsed", "failed", "failed_to_enqueue"]);

export function useResumeStatus(uploadId: string | null) {
  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId ?? "" },
    {
      enabled: !!uploadId,
      refetchInterval: (query) => {
        const data = query.state.data;
        if (!data) return POLL_INTERVAL_MS;
        if (TERMINAL_STATUSES.has(data.uploadStatus)) return false;
        return POLL_INTERVAL_MS;
      },
      retry: false,
    },
  );

  return {
    uploadStatus: query.data?.uploadStatus ?? null,
    resumeId: query.data?.resumeId ?? null,
    isParsed: query.data?.uploadStatus === "parsed" && !!query.data?.resumeId,
    isFailed:
      query.data?.uploadStatus === "failed" ||
      query.data?.uploadStatus === "failed_to_enqueue",
    isProcessing:
      query.data?.uploadStatus === "queued" ||
      query.data?.uploadStatus === "processing",
    isLoading: query.isLoading,
  };
}
