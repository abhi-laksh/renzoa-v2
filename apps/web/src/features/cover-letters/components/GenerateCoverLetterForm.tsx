"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const TONES = ["professional", "enthusiastic", "concise"] as const;
type Tone = (typeof TONES)[number];

export function GenerateCoverLetterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetJobId = searchParams.get("jobId") ?? "";

  const [resumeId, setResumeId] = useState("");
  const [jobId, setJobId] = useState(presetJobId);
  const [tone, setTone] = useState<Tone>("professional");
  const [error, setError] = useState<string | null>(null);

  const { data: resumes } = trpc.resume.list.useQuery();
  const { data: jobs } = trpc.jobs.list.useQuery({ limit: 100 });

  const generateMutation = trpc.tailor.coverLetter.useMutation({
    onSuccess(data) {
      router.push(`/cover-letters/${data.coverLetterId}`);
    },
    onError(err) {
      setError(err.message);
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    generateMutation.mutate({ resumeId, jobId, tone });
  }

  const tint = "#5a3825";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Resume <span className="text-red-400">*</span>
        </label>
        <select
          required
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
          className="w-full rounded-xl border border-[#2a1a10]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#5a3825]/50 focus:ring-2 focus:ring-[#5a3825]/10"
        >
          <option value="">Select a resume…</option>
          {resumes?.map((r) => (
            <option key={r.id} value={r.id}>
              Resume {r.id.slice(0, 8)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job <span className="text-red-400">*</span>
        </label>
        <select
          required
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="w-full rounded-xl border border-[#2a1a10]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#5a3825]/50 focus:ring-2 focus:ring-[#5a3825]/10"
        >
          <option value="">Select a job…</option>
          {jobs?.items.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.company}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-[#2a1a10]">Tone</label>
        <div className="flex gap-2">
          {TONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                tone === t
                  ? "text-[#f5ecdc]"
                  : "border border-[#2a1a10]/15 bg-white text-[#2a1a10]/60 hover:text-[#2a1a10]"
              }`}
              style={tone === t ? { background: tint } : {}}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={generateMutation.isPending || !resumeId || !jobId}
        className="w-full rounded-full py-3 text-sm font-semibold text-[#f5ecdc] transition-opacity disabled:opacity-60"
        style={{ background: tint }}
      >
        {generateMutation.isPending ? "Generating…" : "Generate cover letter"}
      </button>
    </form>
  );
}