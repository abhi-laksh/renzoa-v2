"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";

export function ResumeUploader() {
  const router = useRouter();
  const { state, upload, reset } = useUpload();
  const [dragOver, setDragOver] = useState(false);

  const uploadId = state.status === "success" ? state.uploadId : null;
  const { data: statusData, isParsed, isFailed } = useResumeStatus(uploadId);

  // Redirect once parsing is complete
  if (isParsed && statusData?.resumeId) {
    router.replace(`/resumes/${statusData.resumeId}/edit`);
  }

  const handleFile = useCallback(
    (file: File) => {
      upload(file);
    },
    [upload],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  if (state.status === "uploading") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-10">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-neutral-800" />
        <p className="text-sm text-neutral-500">Uploading your resume…</p>
      </div>
    );
  }

  if (state.status === "success") {
    if (isFailed) {
      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-10">
          <p className="text-sm font-medium text-red-700">Parsing failed</p>
          <p className="text-xs text-red-500">
            {statusData?.errorMessage ?? "Something went wrong while parsing your PDF."}
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-neutral-900 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700"
          >
            Try again
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-10">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-blue-600" />
        <p className="text-sm text-neutral-500">
          {statusData?.uploadStatus === "processing"
            ? "AI is parsing your resume…"
            : "Queued for processing…"}
        </p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-10">
        <p className="text-sm font-medium text-red-700">{state.message}</p>
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-neutral-900 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <label
      className={`flex cursor-pointer flex-col items-center gap-4 rounded-2xl border-2 border-dashed p-12 transition ${
        dragOver
          ? "border-neutral-500 bg-neutral-100"
          : "border-neutral-300 bg-white hover:border-neutral-400 hover:bg-neutral-50"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="application/pdf"
        className="sr-only"
        onChange={handleChange}
      />
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-2xl">
        📄
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-neutral-800">
          Drop your resume PDF here
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          or click to browse — max 5 MB
        </p>
      </div>
    </label>
  );
}
