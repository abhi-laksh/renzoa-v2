"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";

const MAX_BODY_CHARS = 8000;

export default function CoverLetterEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: cl, isLoading, error } = trpc.coverLetter.get.useQuery({ id });
  const [body, setBody] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (cl) setBody(cl.body);
  }, [cl]);

  const update = trpc.coverLetter.update.useMutation({
    onSuccess() {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#e9dcc1]" />
        <div className="mt-8 h-96 animate-pulse rounded-xl bg-[#e9dcc1]" />
      </div>
    );
  }

  if (error || !cl) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error?.message ?? "Cover letter not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href={`/cover-letters/${id}`} className="font-mono text-xs text-[#7a6553] hover:text-[#5a3825]">
            ← Back to letter
          </Link>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#2a1a10]">Edit cover letter</h1>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="font-mono text-xs text-emerald-600">Saved ✓</span>}
          <button
            onClick={() => update.mutate({ id, body })}
            disabled={update.isPending || body === cl.body}
            className="rounded-lg bg-[#5a3825] px-4 py-2 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517] disabled:opacity-50"
          >
            {update.isPending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-[#2a1a10]">Body</label>
          <span className="font-mono text-xs text-[#7a6553]">
            {body.length} / {MAX_BODY_CHARS}
          </span>
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={MAX_BODY_CHARS}
          rows={24}
          className="mt-2 w-full resize-y rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5 font-sans text-sm leading-relaxed text-[#2a1a10] outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
        />
      </div>

      {update.error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {update.error.message}
        </div>
      )}
    </div>
  );
}
