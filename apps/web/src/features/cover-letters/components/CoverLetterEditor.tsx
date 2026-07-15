"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { CL_LABELS } from "../constants";
import { MAX_BODY_CHARS } from "../../../../../api/src/features/cover-letter/schema";

export function CoverLetterEditor({ id, initialBody }: { id: string; initialBody: string }) {
  const router = useRouter();
  const [body, setBody] = useState(initialBody);
  const [saved, setSaved] = useState(false);

  const update = trpc.coverLetter.update.useMutation({
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSave = () => {
    update.mutate({ id, body });
  };

  const charsLeft = MAX_BODY_CHARS - body.length;

  return (
    <div className="space-y-3">
      <textarea
        value={body}
        onChange={(e) => {
          setBody(e.target.value);
          setSaved(false);
        }}
        rows={24}
        maxLength={MAX_BODY_CHARS}
        className="w-full rounded-xl border px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)]"
        style={{
          borderColor: "var(--border)",
          background: "var(--surface)",
          color: "var(--fg)",
          resize: "vertical",
        }}
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs" style={{ color: "var(--muted)" }}>
          {charsLeft.toLocaleString()} characters remaining
        </span>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-xs text-green-700">Saved ✓</span>
          )}
          {update.error && (
            <span className="text-xs text-red-600">{update.error.message}</span>
          )}
          <button
            onClick={handleSave}
            disabled={update.isPending || body === initialBody}
            className="rounded-lg px-4 py-2 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50"
            style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
          >
            {update.isPending ? CL_LABELS.saving : CL_LABELS.save}
          </button>
        </div>
      </div>
    </div>
  );
}
