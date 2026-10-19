"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";

export function ResumeUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { state, upload, reset } = useUpload();

  const uploadId = state.status === "queued" ? state.uploadId : null;
  const { resume, isParsed } = useResumeStatus(uploadId);

  if (isParsed && resume) {
    router.replace(`/resumes/${resume.id}`);
  }

  function handleFile(file: File) {
    if (!file.type.includes("pdf") && !file.name.endsWith(".pdf")) {
      return;
    }
    upload(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  if (state.status === "uploading") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-blue-300 bg-blue-50 p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
        <p className="text-sm text-blue-700">Uploading…</p>
      </div>
    );
  }

  if (state.status === "queued") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-green-300 bg-green-50 p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />
        <p className="text-sm text-green-700">Parsing your resume…</p>
        <p className="text-xs text-green-600">This usually takes 10–20 seconds.</p>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-12 text-center transition hover:border-neutral-400 hover:bg-neutral-100 cursor-pointer"
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleChange}
      />
      <svg
        className="h-10 w-10 text-neutral-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
        />
      </svg>
      <div>
        <p className="text-sm font-medium text-neutral-700">Drop your PDF here</p>
        <p className="mt-1 text-xs text-neutral-400">or click to browse — max 5 MB</p>
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
          <button type="button" onClick={(e) => { e.stopPropagation(); reset(); }} className="ml-2 underline">
            Retry
          </button>
        </p>
      )}
    </div>
  );
}
