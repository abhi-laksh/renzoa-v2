"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";
import { cn } from "@/lib/utils";

export function ResumeUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { state, uploadFile } = useUpload();

  const uploadId = state.status === "done" ? state.uploadId : null;
  const { uploadStatus, resumeId } = useResumeStatus(uploadId);

  // Navigate to the resume detail once fully parsed
  if (resumeId && uploadStatus === "parsed") {
    router.push(`/resumes/${resumeId}`);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const isIdle = state.status === "idle";
  const isProcessing =
    state.status === "reading" ||
    state.status === "uploading" ||
    (state.status === "done" && uploadStatus && !["parsed", "failed", "failed_to_enqueue"].includes(uploadStatus));

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => isIdle && inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed py-12 text-center transition",
          isIdle
            ? "border-border hover:border-primary/50 hover:bg-surface"
            : "cursor-default border-border bg-surface",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleFileChange}
        />

        {isIdle && (
          <>
            <div className="mb-3 text-4xl">📤</div>
            <p className="font-medium text-fg">Drop your PDF here or click to browse</p>
            <p className="mt-1 text-sm text-muted">PDF only · Max 5 MB</p>
          </>
        )}

        {isProcessing && (
          <>
            <div className="mb-3 animate-spin text-3xl">⚙️</div>
            <p className="font-medium text-fg">
              {state.status === "reading"
                ? "Reading file…"
                : state.status === "uploading"
                  ? "Uploading…"
                  : "Parsing your resume…"}
            </p>
            <p className="mt-1 text-sm text-muted">This may take a few seconds</p>
          </>
        )}

        {state.status === "error" && (
          <>
            <div className="mb-3 text-3xl">❌</div>
            <p className="font-medium text-red-600">Upload failed</p>
            <p className="mt-1 text-sm text-muted">{state.message}</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
              className="mt-3 rounded-md px-3 py-1.5 text-sm text-primary-fg hover:opacity-90"
              style={{ background: "var(--primary)" }}
            >
              Try again
            </button>
          </>
        )}

        {state.status === "done" && uploadStatus === "failed" && (
          <>
            <div className="mb-3 text-3xl">⚠️</div>
            <p className="font-medium text-red-600">Parsing failed</p>
            <p className="mt-1 text-sm text-muted">
              We could not parse your resume. Try a different PDF.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
