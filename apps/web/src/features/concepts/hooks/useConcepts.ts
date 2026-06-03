"use client";

import { useMemo } from "react";
import { trpc } from "@/lib/trpc/client";

/**
 * List all topic sets for the signed-in user, optionally filtered.
 * Mirrors `trpc.concepts.list`.
 */
export function useList(input?: { resumeId?: string; jobId?: string }) {
  return trpc.concepts.list.useQuery(input ?? {}, {
    staleTime: 30_000,
  });
}

/**
 * Best-effort fetch of a single topic set by id.
 *
 * The API does not currently expose a `concepts.get` procedure, so we resolve
 * the requested set from the list endpoint. Topics themselves are not returned
 * by `list` — callers that need the full topic array should rely on the
 * `useGenerate` mutation result and pass topics through navigation state.
 */
export function useGet(id: string | undefined) {
  const query = trpc.concepts.list.useQuery(
    {},
    {
      enabled: Boolean(id),
      staleTime: 30_000,
    },
  );

  const summary = useMemo(() => {
    if (!id || !query.data) return undefined;
    return query.data.find((row) => row.id === id);
  }, [id, query.data]);

  return {
    ...query,
    data: summary,
  };
}

/**
 * Generate a new topic set. On success the list cache is invalidated so the
 * new set appears immediately in any list view.
 */
export function useGenerate() {
  const utils = trpc.useUtils();
  return trpc.concepts.extract.useMutation({
    onSuccess: async () => {
      await utils.concepts.list.invalidate();
    },
  });
}
