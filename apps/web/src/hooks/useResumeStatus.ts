"use client";

import { useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc/client";

const POLL_INTERVALS = [1000, 2000, 4000, 8000, 10000];
const MAX_POLLS = 30;

export function useResumeStatus(uploadId: string | null) {
  const pollCountRef = useRef(0);
  const utils = trpc.useUtils();

  const query = trpc.resume.getByUploadId.useQuery(
    { uploadId: uploadId ?? "" },
    {
      enabled: Boolean(uploadId),
      refetchOnWindowFocus: false,
    },
  );

  const resume = query.data;
  const isTerminal = resume !== undefined && resume !== null;

  useEffect(() => {
    if (!uploadId || isTerminal) return;

    const count = pollCountRef.current;
    if (count >= MAX_POLLS) return;

    const interval = POLL_INTERVALS[Math.min(count, POLL_INTERVALS.length - 1)];
    const timer = setTimeout(() => {
      pollCountRef.current += 1;
      utils.resume.getByUploadId.invalidate({ uploadId });
    }, interval);

    return () => clearTimeout(timer);
  }, [uploadId, isTerminal, query.dataUpdatedAt, utils]);

  return {
    resume,
    isLoading: query.isLoading,
    isParsed: isTerminal && resume !== null,
  };
}
