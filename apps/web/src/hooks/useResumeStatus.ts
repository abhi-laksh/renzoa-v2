"use client";

import { useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc/client";

const TERMINAL = new Set(["parsed", "failed", "failed_to_enqueue"]);
const POLL_INTERVAL_MS = 2000;

export function useResumeStatus(uploadId: string | null) {
  const hasReachedTerminal = useRef(false);

  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId! },
    {
      enabled: !!uploadId && !hasReachedTerminal.current,
      refetchInterval: (data) => {
        if (!data || !data.state.data) return POLL_INTERVAL_MS;
        const status = data.state.data.uploadStatus;
        if (TERMINAL.has(status)) {
          hasReachedTerminal.current = true;
          return false;
        }
        return POLL_INTERVAL_MS;
      },
      retry: false,
    },
  );

  useEffect(() => {
    if (uploadId) {
      hasReachedTerminal.current = false;
    }
  }, [uploadId]);

  return query;
}
