"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useUpdate } from "../hooks/useCoverLetters";

// Keep in sync with apps/api/src/features/cover-letter/schema.ts MAX_BODY_CHARS.
const MAX_BODY_CHARS = 8000;

export type CoverLetterEditorProps = {
  id: string;
  initialBody: string;
};

export function CoverLetterEditor({ id, initialBody }: CoverLetterEditorProps) {
  const [body, setBody] = useState(initialBody);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const update = useUpdate();

  useEffect(() => {
    setBody(initialBody);
  }, [initialBody]);

  const length = body.length;
  const overLimit = length > MAX_BODY_CHARS;
  const empty = length === 0;
  const dirty = body !== initialBody;

  const errorCode = update.error?.data?.code;
  const errorMessage = update.error?.message;

  const onSave = async () => {
    if (overLimit || empty) return;
    try {
      await update.mutateAsync({ id, body });
      setSavedAt(Date.now());
    } catch {
      // surface via update.error below
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="cover-body" className="text-sm font-medium text-fg">
        Body
      </label>
      <textarea
        id="cover-body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={20}
        className="w-full resize-y rounded-md border border-border bg-surface p-4 text-sm leading-relaxed text-fg focus-visible:border-primary focus-visible:outline-none"
        aria-invalid={overLimit}
        aria-describedby="cover-body-counter"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          id="cover-body-counter"
          className={`text-xs ${overLimit ? "text-rose-600" : "text-muted"}`}
        >
          {length.toLocaleString()}/{MAX_BODY_CHARS.toLocaleString()} characters
        </p>
        <div className="flex items-center gap-3">
          {savedAt && !dirty && !update.isPending && (
            <span className="text-xs text-emerald-600">Saved</span>
          )}
          <button
            type="button"
            onClick={onSave}
            disabled={update.isPending || overLimit || empty || !dirty}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-cta px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {update.isPending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {overLimit && (
        <p role="alert" className="text-xs text-rose-600">
          Body exceeds the {MAX_BODY_CHARS.toLocaleString()}-character limit.
        </p>
      )}
      {empty && (
        <p role="alert" className="text-xs text-rose-600">
          Body cannot be empty.
        </p>
      )}

      {update.error && (
        <div
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
        >
          {errorCode === "BAD_REQUEST"
            ? errorMessage
            : errorCode === "NOT_FOUND"
              ? "This cover letter no longer exists."
              : `Save failed: ${errorMessage ?? "Unknown error."}`}
        </div>
      )}
    </div>
  );
}
