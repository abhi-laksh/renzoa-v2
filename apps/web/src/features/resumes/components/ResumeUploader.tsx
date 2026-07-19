"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";
import { ResumeStatusBadge } from "./ResumeStatusBadge";
import { RESUMES_LABELS } from "../constants";

const MAX_BYTES = 5 * 1024 * 1024;

export function ResumeUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const { state, upload, reset } = useUpload();

  const uploadId = state.status === "done" ? state.uploadId : null;
  const statusQuery = useResumeStatus(uploadId);
  const uploadStatus = statusQuery.data?.uploadStatus;
  const resumeId = statusQuery.data?.resumeId;

  if (uploadStatus === "parsed" && resumeId) {
    router.replace(`/resumes/${resumeId}`);
  }

  function handleFile(file: File) {
    if (file.size > MAX_BYTES) {
      alert("File is too large. Max 5 MB.");
      return;
    }
    if (!file.type.includes("pdf")) {
      alert("Only PDF files are supported.");
      return;
    }
    upload(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  if (state.status === "idle") {
    return (
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 px-8 py-16 text-center transition hover:border-neutral-300 hover:bg-neutral-100"
      >
        <svg
          className="mb-4 size-10 text-neutral-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p className="text-sm font-medium text-neutral-700">{RESUMES_LABELS.dropLabel}</p>
        <p className="mt-1 text-xs text-neutral-400">{RESUMES_LABELS.uploadSubtitle}</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={handleChange}
          className="hidden"
        />
      </div>
    );
  }

  if (state.status === "encoding" || state.status === "uploading") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50 px-8 py-16 text-center">
        <div className="size-8 animate-spin rounded-full border-2 border-[#5a3825] border-t-transparent" />
        <p className="text-sm text-neutral-600">
          {state.status === "encoding" ? "Reading file…" : "Uploading…"}
        </p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 px-8 py-12 text-center">
        <p className="text-sm font-medium text-red-700">Upload failed</p>
        <p className="mt-1 text-xs text-red-500">{state.message}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-full border border-red-200 px-4 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-neutral-100 bg-neutral-50 px-8 py-16 text-center">
      <div className="size-8 animate-spin rounded-full border-2 border-[#5a3825] border-t-transparent" />
      <div>
        <p className="text-sm font-medium text-neutral-700">Processing your resume</p>
        <p className="mt-1 text-xs text-neutral-500">This usually takes 10–30 seconds.</p>
      </div>
      {uploadStatus && (
        <ResumeStatusBadge status={uploadStatus} />
      )}
      {uploadStatus === "failed" && (
        <button
          type="button"
          onClick={reset}
          className="mt-2 rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-100"
        >
          Try again
        </button>
      )}
    </div>
  );
}
