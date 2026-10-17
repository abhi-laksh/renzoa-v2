"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 60;

export function useResumeStatus(uploadId: string | null) {
  const router = useRouter();
  const pollCount = useRef(0);

  const query = trpc.resume.getByUploadId.useQuery(
    { uploadId: uploadId! },
    {
      enabled: !!uploadId,
      refetchInterval(query) {
        const status = query.state.data?.uploadStatus;
        if (!status) return false;
        if (status === "parsed" || status === "failed" || status === "failed_to_enqueue") {
          return false;
        }
        pollCount.current += 1;
        if (pollCount.current >= MAX_POLLS) return false;
        return POLL_INTERVAL_MS;
      },
    },
  );

  useEffect(() => {
    if (query.data?.resume && query.data.uploadStatus === "parsed") {
      router.push(`/resumes/${query.data.resume.id}/edit`);
    }
  }, [query.data, router]);

  return {
    uploadStatus: query.data?.uploadStatus ?? null,
    resume: query.data?.resume ?? null,
    isLoading: query.isLoading,
    isPolling:
      !!uploadId &&
      query.data?.uploadStatus !== "parsed" &&
      query.data?.uploadStatus !== "failed" &&
      query.data?.uploadStatus !== "failed_to_enqueue",
  };
}
