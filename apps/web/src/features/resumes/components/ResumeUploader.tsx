"use client";

import { useRef, useState } from "react";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["application/pdf"];

export function ResumeUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const upload = useUpload();
  const { status: parseStatus, isPolling, errorMessage: parseError } = useResumeStatus(upload.uploadId);

  function validateFile(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type)) return "Only PDF files are supported";
    if (file.size > MAX_FILE_SIZE) return "File must be under 5 MB";
    return null;
  }

  async function handleFile(file: File) {
    setFileError(null);
    const err = validateFile(file);
    if (err) { setFileError(err); return; }
    await upload.uploadPdf(file);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  const isBusy = upload.isPending || isPolling;
  const displayError = fileError ?? upload.error ?? parseError;

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !isBusy && inputRef.current?.click()}
        className={[
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-12 transition",
          dragOver ? "border-neutral-400 bg-neutral-50" : "border-neutral-300 bg-white hover:border-neutral-400 hover:bg-neutral-50",
          isBusy ? "cursor-default opacity-60" : "",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={onInputChange}
          disabled={isBusy}
        />

        {!isBusy && !upload.uploadId && (
          <>
            <svg className="size-8 text-neutral-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <p className="text-sm font-medium text-neutral-700">Drop your PDF here or click to browse</p>
            <p className="text-xs text-neutral-500">PDF only · max 5 MB</p>
          </>
        )}

        {upload.isPending && (
          <div className="flex flex-col items-center gap-2">
            <div className="h-1.5 w-48 overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-neutral-900 transition-all"
                style={{ width: `${upload.progress}%` }}
              />
            </div>
            <p className="text-xs text-neutral-500">Uploading…</p>
          </div>
        )}

        {isPolling && (
          <div className="flex flex-col items-center gap-2">
            <svg className="size-5 animate-spin text-neutral-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <p className="text-xs text-neutral-500">Parsing resume…</p>
            {parseStatus && <ResumeStatusBadge status={parseStatus} />}
          </div>
        )}
      </div>

      {displayError && (
        <p role="alert" className="text-center text-sm text-red-600">{displayError}</p>
      )}
    </div>
  );
}
