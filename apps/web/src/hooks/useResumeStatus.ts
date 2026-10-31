"use client";

import { useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc/client";

const TERMINAL_STATUSES = new Set(["parsed", "failed", "failed_to_enqueue"]);
const POLL_INTERVAL_MS = 2000;

export function useResumeStatus(uploadId: string | null) {
  const utils = trpc.useUtils();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId ?? "" },
    {
      enabled: !!uploadId,
      refetchInterval: false,
      retry: false,
    },
  );

  const status = query.data?.status;

  useEffect(() => {
    if (!uploadId || !status) return;
    if (TERMINAL_STATUSES.has(status)) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      utils.resume.status.invalidate({ uploadId });
    }, POLL_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [uploadId, status, utils.resume.status]);

  return {
    status: query.data?.status ?? null,
    resumeId: query.data?.resumeId ?? null,
    errorMessage: query.data?.errorMessage ?? null,
    isLoading: query.isLoading,
    isTerminal: status ? TERMINAL_STATUSES.has(status) : false,
  };
}
