"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import dayjs from "dayjs";

interface CoverLetterEditorProps {
  id: string;
}

export function CoverLetterEditor({ id }: CoverLetterEditorProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data, isLoading, error } = trpc.coverLetter.get.useQuery({ id });
  const [saved, setSaved] = useState(false);

  const updateMut = trpc.coverLetter.update.useMutation({
    onSuccess() {
      utils.coverLetter.get.invalidate({ id });
      utils.coverLetter.list.invalidate();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-xl bg-[var(--border)]" />;
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error?.message ?? "Cover letter not found"}
      </div>
    );
  }

  function handleSave() {
    if (!textareaRef.current) return;
    updateMut.mutate({ id, body: textareaRef.current.value });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-xs capitalize text-[var(--muted)]">
            {data.tone}
          </span>
          <span className="text-xs text-[var(--muted)]">
            Updated {dayjs(data.updatedAt).format("MMM D, YYYY")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-xs text-green-600">Saved</span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={updateMut.isPending}
            className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
          >
            {updateMut.isPending ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => router.push(`/cover-letters/${id}`)}
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--border)]/40"
          >
            Done
          </button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        defaultValue={data.body}
        rows={30}
        className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 font-sans text-sm leading-relaxed text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
      />
    </div>
  );
}
