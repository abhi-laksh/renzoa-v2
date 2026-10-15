"use client";

import { trpc } from "@/lib/trpc/client";

const TERMINAL_STATUSES = new Set(["parsed", "failed", "failed_to_enqueue"]);
const POLL_INTERVAL_MS = 2000;

export function useResumeStatus(uploadId: string | null) {
  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId! },
    {
      enabled: !!uploadId,
      refetchInterval: (query) => {
        const data = query.state.data;
        if (!data) return POLL_INTERVAL_MS;
        return TERMINAL_STATUSES.has(data.uploadStatus) ? false : POLL_INTERVAL_MS;
      },
    },
  );

  const isTerminal = query.data
    ? TERMINAL_STATUSES.has(query.data.uploadStatus)
    : false;

  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isTerminal,
    isParsed: query.data?.uploadStatus === "parsed",
    isFailed:
      query.data?.uploadStatus === "failed" ||
      query.data?.uploadStatus === "failed_to_enqueue",
  };
}
