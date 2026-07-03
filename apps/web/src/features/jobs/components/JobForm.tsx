"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

export function JobForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jdText, setJdText] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const createJob = trpc.jobs.create.useMutation({
    onSuccess(data) {
      router.replace(`/jobs/${data.jobId}`);
    },
    onError(err) {
      setError(err.message);
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    createJob.mutate({
      title: title.trim(),
      company: company.trim(),
      jdText: jdText.trim(),
      url: url.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-[#2a1a10]/80">Job title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Software Engineer"
            className="mt-1.5 w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm placeholder:text-[#2a1a10]/30 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#2a1a10]/80">Company *</label>
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Corp"
            className="mt-1.5 w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm placeholder:text-[#2a1a10]/30 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/30"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2a1a10]/80">Job description *</label>
        <textarea
          required
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          rows={10}
          placeholder="Paste the full job description here…"
          className="mt-1.5 w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-3 text-sm placeholder:text-[#2a1a10]/30 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/30"
        />
        <p className="mt-1 text-xs text-[#2a1a10]/40">
          {new TextEncoder().encode(jdText).length.toLocaleString()} / 32,768 bytes
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2a1a10]/80">Job URL (optional)</label>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://jobs.example.com/swe"
          className="mt-1.5 w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm placeholder:text-[#2a1a10]/30 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/30"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={createJob.isPending}
        className="w-full rounded-full py-3 text-sm font-semibold text-[#f5ecdc] transition disabled:opacity-60"
        style={{ background: TINT }}
      >
        {createJob.isPending ? "Saving…" : "Save job →"}
      </button>
    </form>
  );
}
