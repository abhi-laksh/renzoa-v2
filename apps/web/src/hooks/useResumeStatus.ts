"use client";

import { trpc } from "@/lib/trpc/client";

const TERMINAL_UPLOAD_STATUSES = new Set(["parsed", "failed", "failed_to_enqueue"]);

export function useResumeStatus(uploadId: string | null) {
  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId ?? "" },
    {
      enabled: !!uploadId,
      refetchInterval: (q) => {
        const data = q.state.data;
        if (!data) return 2000;
        return TERMINAL_UPLOAD_STATUSES.has(data.uploadStatus) ? false : 2000;
      },
    },
  );

  return {
    uploadStatus: query.data?.uploadStatus ?? null,
    resumeId: query.data?.resumeId ?? null,
    parseStatus: query.data?.parseStatus ?? null,
    isLoading: query.isLoading,
  };
}
