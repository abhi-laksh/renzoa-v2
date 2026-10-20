"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const STRATEGIES = [
  { key: "ats-keyword", label: "ATS Keyword", description: "Maximises keyword match for ATS systems." },
  { key: "narrative", label: "Narrative", description: "Tells a compelling career story." },
  { key: "concise", label: "Concise", description: "Tight one-page format with maximum impact." },
] as const;

type Strategy = (typeof STRATEGIES)[number]["key"];

export const dynamic = "force-dynamic";

export default function TailorResumePage() {
  const params = useParams<{ id: string }>();
  const [jobId, setJobId] = useState("");
  const [strategy, setStrategy] = useState<Strategy>("ats-keyword");
  const [result, setResult] = useState<{ tailoredResumeId: string; tailoredResume: unknown } | null>(null);

  const jobsQuery = trpc.jobs.list.useQuery({ limit: 50 });
  const tailorMut = trpc.tailor.resume.useMutation({
    onSuccess(data) {
      setResult({ tailoredResumeId: data.tailoredResumeId, tailoredResume: data.tailoredResume });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!jobId) return;
    tailorMut.mutate({ resumeId: params.id, jobId, strategy });
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-6">
        <Link href={`/resumes/${params.id}`} className="text-sm text-neutral-500 hover:text-neutral-700">
          ← Back to resume
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-neutral-900">Tailor for a job</h1>
        <p className="mt-1 text-sm text-neutral-500">Select a job and tailoring style to create a targeted version.</p>
      </div>

      {result ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <p className="font-medium text-green-800">Tailoring complete!</p>
            <p className="mt-1 text-sm text-green-700">Saved as tailored resume <code className="rounded bg-green-100 px-1 text-xs">{result.tailoredResumeId}</code>.</p>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-neutral-900 p-5 text-xs text-neutral-100">
            {JSON.stringify(result.tailoredResume, null, 2)}
          </pre>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="text-sm text-neutral-500 underline"
          >
            Tailor again
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Select a job
            </label>
            {jobsQuery.isLoading ? (
              <div className="h-10 animate-pulse rounded-lg bg-neutral-100" />
            ) : jobsQuery.data?.items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 p-4 text-center">
                <p className="text-sm text-neutral-500">No jobs yet.</p>
                <Link href="/jobs/new" className="mt-1 text-sm text-[#5a3825] underline">
                  Create a job first
                </Link>
              </div>
            ) : (
              <select
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                required
                className="block w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-[#5a3825] focus:outline-none"
              >
                <option value="">-- Choose a job --</option>
                {jobsQuery.data?.items.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}{j.company ? ` @ ${j.company}` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Tailoring style
            </label>
            <div className="space-y-2">
              {STRATEGIES.map((s) => (
                <label
                  key={s.key}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    strategy === s.key
                      ? "border-[#5a3825] bg-[#5a3825]/5"
                      : "border-neutral-200 bg-white hover:border-neutral-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="strategy"
                    value={s.key}
                    checked={strategy === s.key}
                    onChange={() => setStrategy(s.key)}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{s.label}</p>
                    <p className="text-xs text-neutral-500">{s.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!jobId || tailorMut.isPending}
            className="w-full rounded-full bg-[#5a3825] py-3 text-sm font-medium text-white transition hover:bg-[#4a2e1e] disabled:opacity-60"
          >
            {tailorMut.isPending ? "Tailoring…" : "Tailor resume"}
          </button>

          {tailorMut.error && (
            <p role="alert" className="text-sm text-red-600">{tailorMut.error.message}</p>
          )}
        </form>
      )}
    </main>
  );
}
