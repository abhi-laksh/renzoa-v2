"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const MAX_JD_CHARS = 32 * 1024;

export function JobForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jdText, setJdText] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const createMut = trpc.jobs.create.useMutation({
    onSuccess() {
      router.push("/jobs");
    },
    onError(err) {
      const msg = err.message;
      if (msg.includes("OVERSIZE")) {
        setError("Job description is too long (max 32 KB).");
      } else {
        setError(msg);
      }
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const encoder = new TextEncoder();
    if (encoder.encode(jdText).byteLength > MAX_JD_CHARS) {
      setError("Job description is too long (max 32 KB).");
      return;
    }

    createMut.mutate({
      title: title.trim(),
      company: company.trim(),
      jdText: jdText.trim(),
      url: url.trim() || undefined,
    });
  }

  const isLoading = createMut.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#7a6553]">
            Job title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Software Engineer"
            className="w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#c9b89d] outline-none transition focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]/30"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#7a6553]">
            Company *
          </label>
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Corp"
            className="w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#c9b89d] outline-none transition focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]/30"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          Job posting URL (optional)
        </label>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://jobs.example.com/123"
          className="w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#c9b89d] outline-none transition focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]/30"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          Job description *
        </label>
        <textarea
          required
          rows={12}
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description here…"
          className="w-full resize-y rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder-[#c9b89d] outline-none transition focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]/30"
        />
        <p className="mt-1 text-right font-mono text-xs text-[#7a6553]">
          {new TextEncoder().encode(jdText).byteLength.toLocaleString()} / 32,768 bytes
        </p>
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
          {isLoading ? "Saving…" : "Save job"}
        </button>
      </div>
    </form>
  );
}
