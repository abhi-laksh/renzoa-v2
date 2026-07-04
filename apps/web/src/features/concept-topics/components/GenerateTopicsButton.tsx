"use client";

import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface Props {
  resumeId: string;
  jobId: string;
  onGenerated?: (topicSetId: string) => void;
}

export function GenerateTopicsButton({ resumeId, jobId, onGenerated }: Props) {
  const utils = trpc.useUtils();

  const extract = trpc.concepts.extract.useMutation({
    onSuccess(data) {
      utils.concepts.list.invalidate({ resumeId, jobId });
      onGenerated?.(data.topicSetId);
    },
  });

  return (
    <div className="space-y-2">
      {extract.error && (
        <p className="text-xs text-red-600">{extract.error.message}</p>
      )}
      <button
        onClick={() => extract.mutate({ resumeId, jobId })}
        disabled={extract.isPending}
        className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-50"
        style={{ background: TINT }}
      >
        {extract.isPending ? "Extracting…" : "Extract concept topics"}
      </button>
    </div>
  );
}
