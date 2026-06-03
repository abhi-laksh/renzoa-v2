"use client";

import { trpc } from "@/lib/trpc/client";

/**
 * Wraps the upload.resume tRPC mutation. Invalidates upload list on success
 * so any future list view picks up the new entry automatically.
 */
export function useUploadResume() {
  const utils = trpc.useUtils();
  return trpc.upload.resume.useMutation({
    onSuccess: async () => {
      // List procedure does not exist yet; invalidate the namespace so future
      // queries on the upload router are refreshed once it's wired up.
      await utils.upload.invalidate();
    },
  });
}

/**
 * Placeholder for an eventual `upload.list` procedure. The router currently
 * only exposes `.resume`, so this returns an empty stub with the same shape a
 * real query hook would expose. Swap to `trpc.upload.list.useQuery()` once
 * the procedure ships.
 */
export function useUploadsList() {
  return {
    data: [] as Array<{
      uploadId: string;
      fileName: string;
      status: "queued" | "processing" | "parsed" | "failed" | "failed_to_enqueue";
      createdAt?: string;
    }>,
    isLoading: false,
    isError: false,
    error: null as Error | null,
  };
}
