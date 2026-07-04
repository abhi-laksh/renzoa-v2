"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

const STRATEGIES = ["behavioural", "technical", "system-design"] as const;

const STRATEGY_LABEL: Record<string, string> = {
  behavioural: "Behavioural",
  technical: "Technical",
  "system-design": "System Design",
};

interface Props {
  resumeId: string;
  jobId: string;
  onGenerated: (qaSetId: string) => void;
}

export function GenerateQaForm({ resumeId, jobId, onGenerated }: Props) {
  const [strategy, setStrategy] = useState<(typeof STRATEGIES)[number]>("behavioural");
  const [count, setCount] = useState(10);

  const generate = trpc.interviewQa.generate.useMutation({
    onSuccess(data) {
      onGenerated(data.qaSetId);
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {STRATEGIES.map((s) => (
          <button
            key={s}
            onClick={() => setStrategy(s)}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              strategy === s
                ? "border-[#5a3825] bg-[#5a3825] text-[#f5ecdc]"
                : "border-[#d9c9ad] text-[#2a1a10]/60 hover:border-[#5a3825]/40"
            }`}
          >
            {STRATEGY_LABEL[s]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <label className="text-xs text-[#2a1a10]/55">Questions</label>
        <input
          type="number"
          min={1}
          max={50}
          value={count}
          onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value))))}
          className="w-16 rounded-lg border border-[#d9c9ad] bg-white/70 px-3 py-1.5 text-sm text-[#2a1a10] outline-none focus:border-[#5a3825]/50"
        />
      </div>

      {generate.error && (
        <p className="text-xs text-red-600">{generate.error.message}</p>
      )}

      <button
        onClick={() => generate.mutate({ resumeId, jobId, strategy, count })}
        disabled={generate.isPending}
        className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-50"
        style={{ background: TINT }}
      >
        {generate.isPending ? "Generating…" : "Generate Q&A"}
      </button>
    </div>
  );
}
