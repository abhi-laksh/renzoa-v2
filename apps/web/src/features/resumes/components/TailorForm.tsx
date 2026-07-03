"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface Job {
  id: string;
  title: string;
  company: string;
}

const STRATEGIES = [
  { value: "ats-keyword" as const, label: "ATS Keyword", desc: "Keyword-heavy, optimised for automated screeners." },
  { value: "narrative" as const, label: "Narrative", desc: "Story-driven bullets, great for human reviewers." },
  { value: "concise" as const, label: "Concise", desc: "Tight, minimal. One page target." },
];

interface Props {
  resumeId: string;
  jobs: Job[];
}

export function TailorForm({ resumeId, jobs }: Props) {
  const router = useRouter();
  const [jobId, setJobId] = useState(jobs[0]?.id ?? "");
  const [strategy, setStrategy] = useState<"ats-keyword" | "narrative" | "concise">("ats-keyword");

  const tailorMut = trpc.tailor.resume.useMutation({
    onSuccess(data) {
      router.push(`/tailored-resumes/${data.tailoredResumeId}`);
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    tailorMut.mutate({ resumeId, jobId, strategy });
  }

  if (tailorMut.isSuccess) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-10 text-center">
        <div className="text-4xl">✨</div>
        <h2 className="mt-4 text-lg font-semibold text-emerald-900">Resume tailored!</h2>
        <p className="mt-2 text-sm text-emerald-700">Redirecting to your tailored resume…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-[#2a1a10]/80">Job</label>
        <select
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#5a3825]/30"
        >
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.company}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2a1a10]/80">Strategy</label>
        <div className="mt-2 space-y-2">
          {STRATEGIES.map((s) => (
            <label
              key={s.value}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                strategy === s.value
                  ? "border-[#5a3825] bg-[#5a3825]/5"
                  : "border-[#2a1a10]/10 bg-white/40 hover:bg-white/60"
              }`}
            >
              <input
                type="radio"
                name="strategy"
                value={s.value}
                checked={strategy === s.value}
                onChange={() => setStrategy(s.value)}
                className="mt-0.5"
              />
              <div>
                <div className="text-sm font-medium">{s.label}</div>
                <div className="mt-0.5 text-xs text-[#2a1a10]/55">{s.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {tailorMut.error && (
        <p className="text-sm text-red-600">{tailorMut.error.message}</p>
      )}

      <button
        type="submit"
        disabled={tailorMut.isPending || !jobId}
        className="w-full rounded-full py-3 text-sm font-semibold text-[#f5ecdc] transition disabled:opacity-60"
        style={{ background: TINT }}
      >
        {tailorMut.isPending ? "Tailoring…" : "Tailor resume →"}
      </button>
    </form>
  );
}
