"use client";

import { useRef, useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { useResumeStatus } from "@/hooks/useResumeStatus";

const MAX_BYTES = 5 * 1024 * 1024;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ResumeUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = trpc.upload.resume.useMutation({
    onSuccess(data) {
      setUploadId(data.uploadId);
    },
    onError(err) {
      setError(err.message);
    },
  });

  const { uploadStatus, isPolling } = useResumeStatus(uploadId);

  async function handleFile(file: File) {
    setError(null);
    if (file.size > MAX_BYTES) {
      setError("File must be under 5 MB");
      return;
    }
    if (file.type !== "application/pdf") {
      setError("Only PDF files are supported");
      return;
    }
    const fileBase64 = await fileToBase64(file);
    upload.mutate({ fileName: file.name, contentType: file.type, fileBase64 });
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  const isPending = upload.isPending || isPolling;
  const statusLabel =
    uploadStatus === "queued"
      ? "Queued for parsing…"
      : uploadStatus === "processing"
        ? "Parsing your resume…"
        : uploadStatus === "failed" || uploadStatus === "failed_to_enqueue"
          ? "Parsing failed"
          : upload.isPending
            ? "Uploading…"
            : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="flex h-48 w-full max-w-lg cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[#5a3825]/30 bg-white/60 transition hover:border-[#5a3825]/60 hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          className="size-10 text-[#5a3825]/50"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
          />
        </svg>
        <p className="text-sm font-medium text-[#2a1a10]/70">
          {isPending ? statusLabel : "Drop your PDF here or click to browse"}
        </p>
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/40">
          PDF · max 5 MB
        </p>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleChange}
      />
      {(uploadStatus === "failed" || uploadStatus === "failed_to_enqueue") && (
        <p role="alert" className="text-sm text-red-700">
          Parsing failed. Please try uploading again.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
