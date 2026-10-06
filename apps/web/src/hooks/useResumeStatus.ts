"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const TERMINAL_STATUSES = new Set(["parsed", "failed", "failed_to_enqueue"]);
const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 60;

export function useResumeStatus(uploadId: string | null) {
  const router = useRouter();
  const pollCount = useRef(0);

  const query = trpc.resume.status.useQuery(
    { uploadId: uploadId ?? "" },
    {
      enabled: !!uploadId,
      refetchInterval: (q) => {
        if (!uploadId) return false;
        const status = q.state.data?.status;
        if (status && TERMINAL_STATUSES.has(status)) return false;
        if (pollCount.current >= MAX_POLLS) return false;
        return POLL_INTERVAL_MS;
      },
    },
  );

  useEffect(() => {
    if (!query.data) return;
    pollCount.current += 1;
    if (query.data.status === "parsed" && query.data.resumeId) {
      router.push(`/resumes/${query.data.resumeId}/edit`);
    }
  }, [query.data, router]);

  return {
    status: query.data?.status ?? null,
    resumeId: query.data?.resumeId ?? null,
    errorMessage: query.data?.errorMessage ?? null,
    isPolling: !!uploadId && !TERMINAL_STATUSES.has(query.data?.status ?? ""),
  };
}
