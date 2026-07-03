"use client";

import { useState } from "react";
import { TINT } from "@/components/site/theme";

interface Job {
  id: string;
  title: string;
  company: string;
}

const STRATEGIES = [
  { value: "ats-keyword", label: "ATS Keyword", desc: "Keyword-heavy, optimised for automated screeners." },
  { value: "narrative", label: "Narrative", desc: "Story-driven bullets, great for human reviewers." },
  { value: "concise", label: "Concise", desc: "Tight, minimal. One page target." },
] as const;

type Strategy = (typeof STRATEGIES)[number]["value"];

interface Props {
  resumeId: string;
  jobs: Job[];
}

export function TailorForm({ resumeId, jobs }: Props) {
  const [jobId, setJobId] = useState(jobs[0]?.id ?? "");
  const [strategy, setStrategy] = useState<Strategy>("ats-keyword");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/tailor-resume", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resumeId, jobId, strategy }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { message?: string }).message ?? "Tailoring failed");
      }
      setStatus("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-10 text-center">
        <div className="text-4xl">✨</div>
        <h2 className="mt-4 text-lg font-semibold text-emerald-900">Resume tailored!</h2>
        <p className="mt-2 text-sm text-emerald-700">Check your resumes list for the tailored version.</p>
        <a href="/resumes" className="mt-5 inline-block text-sm text-emerald-800 underline">
          View all resumes →
        </a>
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

      {errorMsg && (
        <p className="text-sm text-red-600">{errorMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "loading" || !jobId}
        className="w-full rounded-full py-3 text-sm font-semibold text-[#f5ecdc] transition disabled:opacity-60"
        style={{ background: TINT }}
      >
        {status === "loading" ? "Tailoring…" : "Tailor resume →"}
      </button>
    </form>
  );
}
