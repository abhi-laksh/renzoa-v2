"use client";

import { useState } from "react";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";

const TONE_LABELS: Record<string, string> = {
  professional: "Professional",
  enthusiastic: "Enthusiastic",
  concise: "Concise",
};

interface Props {
  coverLetterId: string;
}

export function CoverLetterDetail({ coverLetterId }: Props) {
  const utils = trpc.useUtils();
  const { data: cl, isLoading, error } = trpc.coverLetter.get.useQuery({ id: coverLetterId });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const updateMut = trpc.coverLetter.update.useMutation({
    onSuccess() {
      utils.coverLetter.get.invalidate({ id: coverLetterId });
      utils.coverLetter.list.invalidate();
      setEditing(false);
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 animate-pulse rounded-lg bg-border/40" />
        <div className="h-64 animate-pulse rounded-xl bg-border/40" />
      </div>
    );
  }

  if (error || !cl) {
    return <p className="text-sm text-red-600">Cover letter not found.</p>;
  }

  const startEdit = () => {
    setDraft(cl.body);
    setEditing(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted">
            {TONE_LABELS[cl.tone] ?? cl.tone}
          </span>
          <p className="mt-0.5 text-xs text-muted/70">
            {dayjs.unix(cl.createdAt).format("MMM D, YYYY [at] h:mm A")}
          </p>
        </div>
        <div className="flex gap-2">
          {!editing ? (
            <button
              onClick={startEdit}
              className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition hover:text-fg"
            >
              Edit
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditing(false)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition hover:text-fg"
              >
                Cancel
              </button>
              <button
                onClick={() => updateMut.mutate({ id: cl.id, body: draft })}
                disabled={updateMut.isPending}
                className={cn(
                  "rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-fg",
                  "transition hover:opacity-90 disabled:opacity-50",
                )}
              >
                {updateMut.isPending ? "Saving…" : "Save"}
              </button>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={20}
          className={cn(
            "w-full rounded-xl border border-border bg-surface px-5 py-4",
            "font-sans text-sm text-fg leading-relaxed",
            "focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y",
          )}
        />
      ) : (
        <div className="rounded-xl border border-border bg-surface px-5 py-5">
          <pre className="whitespace-pre-wrap font-sans text-sm text-fg leading-relaxed">
            {cl.body}
          </pre>
        </div>
      )}

      {updateMut.error && (
        <p className="text-sm text-red-600">{updateMut.error.message}</p>
      )}
    </div>
  );
}
