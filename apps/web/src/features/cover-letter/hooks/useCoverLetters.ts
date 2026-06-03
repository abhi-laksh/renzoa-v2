"use client";

import { trpc } from "@/lib/trpc/client";

/**
 * Wraps `trpc.coverLetter.list` — returns every cover letter belonging to the
 * authenticated user.
 */
export function useList() {
  return trpc.coverLetter.list.useQuery();
}

/**
 * Wraps `trpc.coverLetter.get` for a single cover letter by id.
 */
export function useGet(id: string | undefined) {
  return trpc.coverLetter.get.useQuery(
    { id: id ?? "" },
    { enabled: typeof id === "string" && id.length > 0 },
  );
}

/**
 * Wraps `trpc.tailor.coverLetter` — runs the AI tailoring strategy and persists
 * the result. Invalidates the list so the new letter shows up everywhere.
 */
export function useTailor() {
  const utils = trpc.useUtils();
  return trpc.tailor.coverLetter.useMutation({
    onSuccess: async () => {
      await utils.coverLetter.list.invalidate();
    },
  });
}

/**
 * Wraps `trpc.coverLetter.update` — saves edits to the body. Invalidates both
 * list + this letter's get query so the UI reflects the new body.
 */
export function useUpdate() {
  const utils = trpc.useUtils();
  return trpc.coverLetter.update.useMutation({
    onSuccess: async (data) => {
      await Promise.all([
        utils.coverLetter.list.invalidate(),
        utils.coverLetter.get.invalidate({ id: data.id }),
      ]);
    },
  });
}

/**
 * Wraps `trpc.jobs.list` for the tailor form selector. Returns the standard
 * react-query result whose `data` is `{ items, nextCursor }`.
 */
export function useJobs() {
  return trpc.jobs.list.useQuery({ limit: 100 });
}

/**
 * Resumes router is not yet exposed on the API surface. We return a stable
 * empty shape so the TailorForm can degrade gracefully and prompt the user to
 * upload one. Swap the body to `trpc.resumes.list.useQuery()` once the
 * procedure ships.
 */
export function useResumes() {
  return {
    data: [] as Array<{ id: string; title: string }>,
    isLoading: false,
    isError: false,
    error: null as Error | null,
  };
}
