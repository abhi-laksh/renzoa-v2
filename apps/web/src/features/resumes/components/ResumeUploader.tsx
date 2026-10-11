"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useResumeStatus } from "@/hooks/useResumeStatus";
import { useUpload } from "@/hooks/useUpload";
import { cn } from "@/lib/utils";
import { ResumeStatusBadge, type ResumeStatus } from "./ResumeStatusBadge";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

interface ResumeUploaderProps {
  className?: string;
  maxFileSizeBytes?: number;
}

function validateFile(file: File, maxBytes: number): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "Only PDF files are supported.";
  if (file.size > maxBytes) return `File is too large. Max size is ${Math.round(maxBytes / 1024 / 1024)} MB.`;
  return null;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function ResumeUploader({ className, maxFileSizeBytes = MAX_FILE_SIZE_BYTES }: ResumeUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const { upload, isUploading, error: uploadError } = useUpload();
  const { status, resumeId, error: statusError, isPending } = useResumeStatus(uploadId);

  useEffect(() => {
    if (status === "parsed" && resumeId) {
      router.push(`/resumes/${resumeId}/edit`);
    }
  }, [status, resumeId, router]);

  const busy = isUploading || (!!uploadId && isPending);
  const error = localError ?? uploadError ?? statusError;

  async function handleFile(selected: File) {
    const validationError = validateFile(selected, maxFileSizeBytes);
    setFile(selected);
    setUploadId(null);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError(null);
    try {
      const result = await upload(selected);
      setUploadId(result.uploadId);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (selected) void handleFile(selected);
  }

  function onDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!busy) setDragActive(true);
  }

  function onDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    if (busy) return;
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) void handleFile(dropped);
  }

  function reset() {
    setFile(null);
    setUploadId(null);
    setLocalError(null);
  }

  let stageLabel: string | null = null;
  let badgeStatus: ResumeStatus | null = null;
  if (isUploading) {
    stageLabel = "Uploading file...";
  } else if (status === "queued") {
    stageLabel = "Waiting in queue...";
    badgeStatus = "queued";
  } else if (status === "processing") {
    stageLabel = "Reading your resume...";
    badgeStatus = "processing";
  } else if (status === "parsed") {
    stageLabel = resumeId ? "Done. Opening editor..." : "Finalizing...";
    badgeStatus = "parsed";
  } else if (error) {
    badgeStatus = "failed";
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div
        role="button"
        tabIndex={busy ? -1 : 0}
        aria-disabled={busy}
        aria-label="Upload a PDF resume"
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (busy) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={onDragOver}
        onDragEnter={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5a3825]",
          dragActive
            ? "border-[#5a3825] bg-[#c89a6a]/15"
            : "border-[#5a3825]/25 bg-[#fbf6ea] hover:border-[#5a3825]/50",
          busy && "cursor-not-allowed opacity-70",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-10 w-10 text-[#5a3825]"
          aria-hidden="true"
        >
          <path d="M12 16V4M7 9l5-5 5 5" />
          <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
        <p className="mt-4 text-sm font-medium text-[#2a1a10]">
          {dragActive ? "Drop your PDF here" : "Drag and drop your resume, or click to browse"}
        </p>
        <p className="mt-1 text-xs text-[#2a1a10]/55">
          PDF only, up to {Math.round(maxFileSizeBytes / 1024 / 1024)} MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={onInputChange}
          disabled={busy}
          tabIndex={-1}
        />
      </div>

      {file && (
        <div className="rounded-xl border border-[#5a3825]/15 bg-[#fbf6ea] p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#2a1a10]">{file.name}</p>
              <p className="text-xs text-[#2a1a10]/55">{formatSize(file.size)}</p>
            </div>
            {badgeStatus && <ResumeStatusBadge status={badgeStatus} className="shrink-0" />}
          </div>

          {busy && (
            <div className="mt-4">
              <div className="h-1.5 overflow-hidden rounded-full bg-[#5a3825]/10">
                <div
                  className={cn(
                    "h-full rounded-full bg-[#5a3825] transition-all duration-500",
                    isUploading && "w-1/3",
                    status === "queued" && "w-1/2",
                    status === "processing" && "w-3/4",
                    status === "parsed" && "w-full",
                  )}
                />
              </div>
              {stageLabel && (
                <p className="mt-2 text-xs text-[#2a1a10]/65" aria-live="polite">
                  {stageLabel}
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
              <button
                type="button"
                onClick={reset}
                className="shrink-0 text-sm font-medium text-[#5a3825] underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
