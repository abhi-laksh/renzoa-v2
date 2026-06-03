"use client";

import { trpc } from "@/lib/trpc/client";

/**
 * Lists Q&A sets for the signed-in user. Optional filters narrow by
 * resumeId / jobId; omit them to get every set across the account.
 */
export function useList(filters?: { resumeId?: string; jobId?: string }) {
  return trpc.interviewQa.list.useQuery(filters ?? {});
}

/**
 * Fetches a single Q&A set with its items. Enabled only when an id is
 * provided so the hook can sit safely behind dynamic routes.
 */
export function useGet(id: string | undefined) {
  return trpc.interviewQa.get.useQuery(
    { id: id ?? "" },
    { enabled: Boolean(id) },
  );
}

/**
 * Wraps the generate mutation. Invalidates the list so the new set
 * appears on the index page without a manual refresh.
 */
export function useGenerate() {
  const utils = trpc.useUtils();
  return trpc.interviewQa.generate.useMutation({
    onSuccess: async () => {
      await utils.interviewQa.list.invalidate();
    },
  });
}
