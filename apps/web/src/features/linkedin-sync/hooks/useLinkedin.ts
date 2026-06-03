"use client";

import { trpc } from "@/lib/trpc/client";

/**
 * Wraps the `linkedin.sync` tRPC mutation.
 *
 * The server contract returns `{ resumeId, cached }` (see
 * `apps/api/src/features/linkedin-sync/service.ts`). We surface that shape
 * unchanged; a callsite is free to query the resume by id once a
 * `resume.get` procedure ships.
 *
 * NOTE: The spec mentions `{ resume, cached }`, but the live service does
 * not return the resume JSON inline — only `resumeId`. If/when the API is
 * extended to inline the resume, expand this hook's return type.
 */
export function useSync() {
  const utils = trpc.useUtils();
  return trpc.linkedin.sync.useMutation({
    onSuccess: async () => {
      // Future-proof: invalidate the linkedin namespace so list/get queries
      // (when they exist) refresh after a successful sync.
      await utils.linkedin.invalidate();
    },
  });
}

// `useGetSynced` intentionally omitted: no `linkedin.list` / `linkedin.get`
// procedure exists on the router today. Add it here once the API exposes one.
