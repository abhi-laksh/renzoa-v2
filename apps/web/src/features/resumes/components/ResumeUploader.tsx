"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "application/pdf";

export function ResumeUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const { state, upload, reset } = useUpload();
  const uploadId = state.phase === "done" ? state.uploadId : null;
  const { status, resumeId, isTerminal } = useResumeStatus(uploadId);

  // Redirect once parsed
  if (isTerminal && status === "parsed" && resumeId) {
    router.replace(`/resumes/${resumeId}/edit`);
  }

  function validate(file: File): string | null {
    if (file.type !== ACCEPT && !file.name.endsWith(".pdf")) {
      return "Only PDF files are accepted.";
    }
    if (file.size > MAX_BYTES) {
      return "File must be 5 MB or smaller.";
    }
    return null;
  }

  function handleFile(file: File) {
    setClientError(null);
    const err = validate(file);
    if (err) {
      setClientError(err);
      return;
    }
    upload(file);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  const isUploading = state.phase === "uploading";
  const isProcessing = uploadId && !isTerminal;
  const isBusy = isUploading || isProcessing;

  return (
    <div className="flex flex-col gap-6">
      <div
        role="button"
        tabIndex={0}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !isBusy && inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && !isBusy && inputRef.current?.click()}
        className={`flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver
            ? "border-[#5a3825] bg-[#5a3825]/5"
            : "border-neutral-200 bg-neutral-50 hover:border-[#5a3825]/40"
        } ${isBusy ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={onInputChange}
          disabled={!!isBusy}
        />
        <svg
          className="h-10 w-10 text-neutral-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
          />
        </svg>

        {isUploading ? (
          <p className="text-sm font-medium text-neutral-700">Uploading…</p>
        ) : isProcessing ? (
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-medium text-neutral-700">Parsing your resume…</p>
            <ResumeStatusBadge status={status} />
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-neutral-700">
              Drop your PDF here, or{" "}
              <span className="text-[#5a3825] underline underline-offset-2">browse</span>
            </p>
            <p className="text-xs text-neutral-400">PDF up to 5 MB</p>
          </>
        )}
      </div>

      {(clientError || state.phase === "error") && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {clientError ?? (state.phase === "error" ? state.message : null)}
          <button
            type="button"
            onClick={() => { setClientError(null); reset(); }}
            className="ml-2 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {isTerminal && status === "failed" && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Parsing failed. Please try a different PDF.
          <button
            type="button"
            onClick={() => reset()}
            className="ml-2 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
