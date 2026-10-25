"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const TONES = ["professional", "enthusiastic", "concise"] as const;
type Tone = (typeof TONES)[number];

export function CoverLetterGenerateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [resumeId, setResumeId] = useState("");
  const [jobId, setJobId] = useState(searchParams.get("jobId") ?? "");
  const [tone, setTone] = useState<Tone>("professional");
  const [error, setError] = useState<string | null>(null);

  const jobsQuery = trpc.jobs.list.useQuery({ limit: 100 });

  const generateMut = trpc.tailor.coverLetter.useMutation({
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
    if (!resumeId || !jobId) {
      setError("Please select a resume and a job.");
      return;
    }
    generateMut.mutate({ resumeId, jobId, tone });
  }

  const isLoading = generateMut.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          Resume ID *
        </label>
        <input
          type="text"
          required
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
          placeholder="Paste your resume ID"
          className="w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#c9b89d] outline-none transition focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]/30"
        />
        <p className="mt-1 text-xs text-[#7a6553]">
          You can find your resume ID on the{" "}
          <a href="/resumes" className="underline underline-offset-2">Resumes</a> page.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          Job *
        </label>
        {jobsQuery.isLoading ? (
          <div className="h-10 animate-pulse rounded-lg bg-[#fdf8ec]" />
        ) : (
          <select
            required
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            className="w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm text-[#2a1a10] outline-none transition focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]/30"
          >
            <option value="">Select a job…</option>
            {jobsQuery.data?.items.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} — {job.company}
              </option>
            ))}
          </select>
        )}
        {!jobsQuery.isLoading && !jobsQuery.data?.items.length && (
          <p className="mt-1 text-xs text-[#7a6553]">
            No jobs saved. <a href="/jobs/new" className="underline underline-offset-2">Add a job first.</a>
          </p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          Tone
        </label>
        <div className="flex gap-2">
          {TONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm capitalize transition ${
                tone === t
                  ? "border-[#5a3825] bg-[#5a3825] text-[#fdf8ec]"
                  : "border-[#d9c9ad] bg-[#fdf8ec] text-[#7a6553] hover:border-[#5a3825]/50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-[#d9c9ad] px-4 py-2.5 text-sm text-[#7a6553] transition hover:border-[#5a3825] hover:text-[#5a3825]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLoading ? "Generating…" : "Generate cover letter"}
        </button>
      </div>
    </form>
  );
}
