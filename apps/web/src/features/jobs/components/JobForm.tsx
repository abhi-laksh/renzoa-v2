"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const MAX_JD_CHARS = 32000;

export function JobForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jdText, setJdText] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const createMutation = trpc.jobs.create.useMutation({
    onSuccess() {
      router.push("/jobs");
    },
    onError(err) {
      setError(err.message);
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    createMutation.mutate({
      title: title.trim(),
      company: company.trim(),
      jdText: jdText.trim(),
      url: url.trim() || undefined,
    });
  }

  const tint = "#5a3825";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
            Job title <span className="text-red-400">*</span>
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Software Engineer"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#5a3825]/50 focus:ring-2 focus:ring-[#5a3825]/10"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
            Company <span className="text-red-400">*</span>
          </label>
          <input
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Corp"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#5a3825]/50 focus:ring-2 focus:ring-[#5a3825]/10"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job description <span className="text-red-400">*</span>
        </label>
        <textarea
          required
          rows={10}
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          maxLength={MAX_JD_CHARS}
          placeholder="Paste the full job description here…"
          className="w-full resize-y rounded-xl border border-[#2a1a10]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#5a3825]/50 focus:ring-2 focus:ring-[#5a3825]/10"
        />
        <p className="mt-1 text-right text-xs text-[#2a1a10]/40">
          {jdText.length} / {MAX_JD_CHARS}
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#2a1a10]">
          Job URL <span className="text-[#2a1a10]/40 font-normal">(optional)</span>
        </label>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://company.com/careers/..."
          className="w-full rounded-xl border border-[#2a1a10]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#5a3825]/50 focus:ring-2 focus:ring-[#5a3825]/10"
        />
      </div>

      <button
        type="submit"
        disabled={createMutation.isPending}
        className="w-full rounded-full py-3 text-sm font-semibold text-[#f5ecdc] transition-opacity disabled:opacity-60"
        style={{ background: tint }}
      >
        {createMutation.isPending ? "Saving…" : "Save job"}
      </button>
    </form>
  );
}