"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

const MAX_BODY_CHARS = 8000;

const TONE_LABEL: Record<string, string> = {
  professional: "Professional",
  enthusiastic: "Enthusiastic",
  concise: "Concise",
};

interface Props {
  params: Promise<{ id: string }>;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });
}

export default function CoverLetterDetailPage({ params }: Props) {
  const { id } = use(params);
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState("");

  const { data, isLoading, error } = trpc.coverLetter.get.useQuery({ id });

  const utils = trpc.useUtils();
  const update = trpc.coverLetter.update.useMutation({
    onSuccess(updated) {
      setBody(updated.body);
      setEditing(false);
      utils.coverLetter.list.invalidate();
    },
  });

  useEffect(() => {
    if (data) setBody(data.body);
  }, [data]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#2a1a10]/8" />
        <div className="h-64 animate-pulse rounded-2xl bg-[#2a1a10]/8" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-red-600">{error?.message ?? "Cover letter not found."}</p>
        <Link href="/cover-letters" className="mt-4 inline-block text-sm text-[#5a3825] underline">
          ← Back to cover letters
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 space-y-8">
      <div>
        <Link
          href="/cover-letters"
          className="font-mono text-[11px] uppercase tracking-widest text-[#2a1a10]/45 transition hover:text-[#2a1a10]/70"
        >
          ← Cover Letters
        </Link>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl tracking-tight text-[#2a1a10]">
              {TONE_LABEL[data.tone] ?? data.tone} cover letter
            </h1>
            <p className="mt-1 text-sm text-[#2a1a10]/55">
              Generated {formatDate(data.createdAt)}
            </p>
          </div>
          <button
            onClick={() => setEditing((v) => !v)}
            className="shrink-0 rounded-full border border-[#d9c9ad] px-4 py-1.5 text-xs text-[#5a3825] transition hover:border-[#5a3825]/40"
          >
            {editing ? "Cancel" : "Edit"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#d9c9ad] bg-[#fbf6ea] p-6 space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#2a1a10]/55">Letter</h2>

        {editing ? (
          <div className="space-y-3">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={20}
              maxLength={MAX_BODY_CHARS}
              className="w-full resize-y rounded-xl border border-[#d9c9ad] bg-white/70 px-4 py-3 text-sm text-[#2a1a10] leading-relaxed outline-none focus:border-[#5a3825]/50 focus:ring-1 focus:ring-[#5a3825]/20"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#2a1a10]/40">
                {body.length}/{MAX_BODY_CHARS}
              </span>
              <button
                onClick={() => update.mutate({ id, body })}
                disabled={update.isPending || body === data.body || body.length === 0}
                className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-40"
                style={{ background: TINT }}
              >
                {update.isPending ? "Saving…" : "Save changes"}
              </button>
            </div>
            {update.error && (
              <p className="text-xs text-red-600">{update.error.message}</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-[#2a1a10]/80 leading-relaxed whitespace-pre-line">{body}</p>
        )}
      </div>
    </div>
  );
}
