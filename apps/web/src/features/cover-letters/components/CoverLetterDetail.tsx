"use client";

import { useState } from "react";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import type { CoverLetter } from "../../../../../api/src/features/cover-letter/schema";
import { MAX_BODY_CHARS } from "../../../../../api/src/features/cover-letter/schema";

interface CoverLetterDetailProps {
  coverLetter: CoverLetter;
}

export function CoverLetterDetail({ coverLetter }: CoverLetterDetailProps) {
  const [body, setBody] = useState(coverLetter.body);
  const [editing, setEditing] = useState(false);

  const updateMutation = trpc.coverLetter.update.useMutation({
    onSuccess: () => setEditing(false),
  });

  const handleSave = () => {
    updateMutation.mutate({ id: coverLetter.id, body });
  };

  const handleCancel = () => {
    setBody(coverLetter.body);
    setEditing(false);
  };

  const charCount = body.length;
  const overLimit = charCount > MAX_BODY_CHARS;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-border/60 px-3 py-1 text-xs text-muted capitalize">
            {coverLetter.tone}
          </span>
          <p className="mt-2 text-xs text-muted/70">
            Created {dayjs.unix(coverLetter.createdAt / 1000).format("MMM D, YYYY")}
          </p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="rounded-md border border-border px-3 py-1.5 text-sm text-muted transition hover:border-accent hover:text-fg"
          >
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={20}
            className="w-full rounded-lg border border-border bg-surface p-4 text-sm text-fg leading-relaxed focus:border-accent focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3">
            <p className={`text-xs ${overLimit ? "text-red-600" : "text-muted/70"}`}>
              {charCount.toLocaleString()} / {MAX_BODY_CHARS.toLocaleString()} characters
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="rounded-md border border-border px-3 py-1.5 text-sm text-muted hover:text-fg"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={overLimit || updateMutation.isPending}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-primary-fg transition hover:opacity-90 disabled:opacity-50"
                style={{ background: "var(--primary)" }}
              >
                {updateMutation.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
          {updateMutation.error && (
            <p className="text-xs text-red-600">{updateMutation.error.message}</p>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-surface p-6">
          <p className="whitespace-pre-wrap text-sm text-fg leading-relaxed">{body}</p>
        </div>
      )}
    </div>
  );
}
