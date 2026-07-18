"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { QaItem } from "./QaItem";
import { GenerateQaForm } from "./GenerateQaForm";
import { cn } from "@/lib/utils";

const STRATEGIES = ["behavioural", "technical", "system-design"] as const;
type Strategy = (typeof STRATEGIES)[number];

export function QaTabs({ resumeId }: { resumeId: string }) {
  const [activeStrategy, setActiveStrategy] = useState<Strategy>("behavioural");
  const [showForm, setShowForm] = useState(false);

  const { data: sets, isLoading } = trpc.interviewQa.list.useQuery({ resumeId });
  const utils = trpc.useUtils();

  const stratSets = sets?.filter((s) => s.strategy === activeStrategy) ?? [];

  const { data: latestDetail } = trpc.interviewQa.get.useQuery(
    { id: stratSets[0]?.id ?? "" },
    { enabled: stratSets.length > 0 },
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-1 rounded-full bg-[#2a1a10]/5 p-1">
          {STRATEGIES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setActiveStrategy(s)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium capitalize transition",
                activeStrategy === s
                  ? "bg-[#5a3825] text-white"
                  : "text-[#2a1a10]/60 hover:text-[#2a1a10]",
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full border border-[#5a3825]/30 px-4 py-1.5 text-xs font-medium text-[#5a3825] hover:bg-[#5a3825]/5"
        >
          {showForm ? "Cancel" : "Generate Q&A"}
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5">
          <GenerateQaForm
            resumeId={resumeId}
            onSuccess={() => {
              setShowForm(false);
              utils.interviewQa.list.invalidate({ resumeId });
            }}
          />
        </div>
      )}

      {isLoading && <p className="text-sm text-[#2a1a10]/50">Loading…</p>}

      {!isLoading && stratSets.length === 0 && (
        <p className="text-sm text-[#2a1a10]/40">
          No {activeStrategy} Q&A generated yet. Click "Generate Q&A" above.
        </p>
      )}

      {latestDetail && (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-[#2a1a10]/40">{latestDetail.items.length} questions</p>
          {latestDetail.items.map((item, i) => (
            <QaItem key={i} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
