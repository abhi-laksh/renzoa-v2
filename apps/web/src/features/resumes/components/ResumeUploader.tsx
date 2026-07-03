"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TINT } from "@/components/site/theme";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";

export function ResumeUploader() {
  const router = useRouter();
  const { state, upload, reset } = useUpload();
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { status: parseStatus, resumeId, isTerminal } = useResumeStatus(uploadId);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        alert("Only PDF files are supported.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("File must be under 5 MB.");
        return;
      }
      const id = await upload(file);
      if (id) setUploadId(id);
    },
    [upload],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  if (parseStatus === "parsed" && resumeId) {
    router.replace(`/resumes/${resumeId}`);
    return null;
  }

  if (state.status === "done" || uploadId) {
    return (
      <div className="rounded-3xl border border-white/70 bg-white/55 p-10 text-center backdrop-blur">
        <div className="text-4xl">⏳</div>
        <h2 className="mt-4 text-lg font-semibold">Parsing your resume…</h2>
        <p className="mt-2 text-sm text-[#2a1a10]/60">
          {parseStatus === "processing"
            ? "AI is extracting your experience."
            : parseStatus === "failed"
              ? "Parsing failed. Please try again."
              : "Queued for processing."}
        </p>
        {(parseStatus === "failed" || parseStatus === "failed_to_enqueue") && (
          <button
            type="button"
            onClick={() => { reset(); setUploadId(null); }}
            className="mt-5 rounded-full border border-[#2a1a10]/15 px-5 py-2 text-sm text-[#2a1a10]/70 hover:bg-white"
          >
            Try again
          </button>
        )}
        {!isTerminal && (
          <div className="mt-5 flex justify-center gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-2 animate-bounce rounded-full"
                style={{ background: TINT, animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`group cursor-pointer rounded-3xl border-2 border-dashed bg-white/40 p-14 text-center transition ${
        dragging ? "border-[#5a3825] bg-white/60" : "border-[#2a1a10]/20 hover:border-[#5a3825]/60 hover:bg-white/55"
      }`}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white/70 text-2xl shadow-sm">
        📄
      </div>
      <h2 className="mt-5 text-lg font-semibold">Drop your resume PDF here</h2>
      <p className="mt-2 text-sm text-[#2a1a10]/60">or click to browse · PDF only · max 5 MB</p>
      {state.status === "uploading" && (
        <div className="mt-6">
          <div className="mx-auto h-1.5 w-48 overflow-hidden rounded-full bg-[#e9dcc1]">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${state.progress}%`, background: TINT }}
            />
          </div>
          <p className="mt-2 font-mono text-xs text-[#2a1a10]/50">Uploading…</p>
        </div>
      )}
      {state.status === "error" && (
        <p className="mt-4 text-sm text-red-600">{state.message}</p>
      )}
    </div>
  );
}
