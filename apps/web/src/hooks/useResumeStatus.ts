"use client";

import { skipToken } from "@tanstack/react-query";
import { trpc } from "@/lib/trpc/client";

const BASE_INTERVAL_MS = 2000;
const MAX_INTERVAL_MS = 8000;

const FAILED_STATUSES = new Set(["failed", "failed_to_enqueue"]);

export type ResumeUploadStatus =
  | "queued"
  | "processing"
  | "parsed"
  | "failed"
  | "failed_to_enqueue";

function isTerminal(status: ResumeUploadStatus | undefined, resumeId: string | null | undefined) {
  if (!status) return false;
  if (FAILED_STATUSES.has(status)) return true;
  return status === "parsed" && !!resumeId;
}

export function useResumeStatus(uploadId: string | null | undefined) {
  const query = trpc.resume.status.useQuery(uploadId ? { uploadId } : skipToken, {
    retry: 2,
    refetchOnWindowFocus: false,
    refetchInterval: (q) => {
      const data = q.state.data;
      if (q.state.status === "error") return false;
      if (isTerminal(data?.status, data?.resumeId)) return false;
      const attempt = Math.max(q.state.dataUpdateCount - 1, 0);
      return Math.min(BASE_INTERVAL_MS * 2 ** attempt, MAX_INTERVAL_MS);
    },
  });

  const status = query.data?.status;
  const terminal = isTerminal(status, query.data?.resumeId);
  const failed = !!status && FAILED_STATUSES.has(status);

  const error = query.error
    ? query.error.message
    : failed
      ? (query.data?.errorMessage ?? "Resume parsing failed")
      : null;

  return {
    status,
    resumeId: query.data?.resumeId ?? null,
    error,
    isPending: !!uploadId && !terminal && !query.error,
  };
}
