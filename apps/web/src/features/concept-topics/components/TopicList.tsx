"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { GenerateTopicsForm } from "./GenerateTopicsForm";

export function TopicList({ resumeId }: { resumeId: string }) {
  const [showForm, setShowForm] = useState(false);
  const { data: sets, isLoading } = trpc.concepts.list.useQuery({ resumeId: resumeId });
  const utils = trpc.useUtils();

  const latest = sets?.[0];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-[#2a1a10]">Concept Topics</p>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full border border-[#5a3825]/30 px-4 py-1.5 text-xs font-medium text-[#5a3825] hover:bg-[#5a3825]/5"
        >
          {showForm ? "Cancel" : "Extract topics"}
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5">
          <GenerateTopicsForm
            resumeId={resumeId}
            onSuccess={() => {
              setShowForm(false);
              utils.concepts.list.invalidate({ resumeId });
            }}
          />
        </div>
      )}

      {isLoading && <p className="text-sm text-[#2a1a10]/50">Loading…</p>}

      {!isLoading && !latest && (
        <p className="text-sm text-[#2a1a10]/40">No topics extracted yet.</p>
      )}

      {latest && <TopicCloud topicSetId={latest.id} />}
    </div>
  );
}

function TopicCloud({ topicSetId }: { topicSetId: string }) {
  const { data: set } = trpc.concepts.get.useQuery({ id: topicSetId });
  if (!set) return null;

  return (
    <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5">
      <p className="mb-3 text-xs text-[#2a1a10]/40">
        {set.topics.length} topics · strategy: {set.strategy}
      </p>
      <div className="flex flex-wrap gap-2">
        {set.topics.map((topic) => (
          <span
            key={topic}
            className="rounded-full border border-[#5a3825]/20 bg-[#5a3825]/5 px-3 py-1 text-sm text-[#5a3825]"
          >
            {topic}
          </span>
        ))}
      </div>
    </div>
  );
}
