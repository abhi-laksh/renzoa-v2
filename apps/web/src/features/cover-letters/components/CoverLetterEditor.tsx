"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";
import type { CoverLetter } from "../../../../../api/src/features/cover-letter/schema";

interface CoverLetterEditorProps {
  coverLetter: CoverLetter;
}

export function CoverLetterEditor({ coverLetter }: CoverLetterEditorProps) {
  const [body, setBody] = useState(coverLetter.body);
  const [saved, setSaved] = useState(false);

  const updateMut = trpc.coverLetter.update.useMutation({
    onSuccess() {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSave = () => {
    updateMut.mutate({ id: coverLetter.id, body });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 capitalize">
            {coverLetter.tone}
          </span>
          <span className="text-xs text-neutral-400">
            Created {dayjs.unix(coverLetter.createdAt).format("MMM D, YYYY")}
          </span>
          {coverLetter.updatedAt !== coverLetter.createdAt && (
            <span className="text-xs text-neutral-400">
              · Updated {dayjs.unix(coverLetter.updatedAt).format("MMM D, YYYY")}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-xs text-green-600">Saved ✓</span>}
          <button
            onClick={handleSave}
            disabled={updateMut.isPending || body === coverLetter.body}
            className="rounded-lg bg-amber-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-40"
          >
            {updateMut.isPending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={20}
        className="w-full rounded-xl border border-neutral-200 p-5 text-sm text-neutral-800 leading-relaxed outline-none focus:ring-2 focus:ring-amber-400 font-sans"
      />

      {updateMut.error && (
        <p className="text-sm text-red-500">{updateMut.error.message}</p>
      )}
    </div>
  );
}
