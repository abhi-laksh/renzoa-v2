"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";
import { TINT, TINT_SOFT } from "@/components/site/theme";
import { cn } from "@/lib/utils";

export function ResumeUploader() {
  const router = useRouter();
  const { state, upload, reset } = useUpload();
  const [dragOver, setDragOver] = useState(false);

  const uploadId = state.status === "success" ? state.uploadId : null;
  const { status: parseStatus, resumeId } = useResumeStatus(uploadId);

  if (parseStatus === "parsed" && resumeId) {
    router.push(`/resumes/${resumeId}`);
  }

  const handleFile = useCallback(
    (file: File) => {
      upload(file);
    },
    [upload],
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  if (state.status === "success" && uploadId) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-10 text-center shadow-sm">
        <div className="grid size-12 place-items-center rounded-full" style={{ background: `${TINT}15` }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={TINT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
            <polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>
        <div>
          <p className="font-semibold text-[#2a1a10]">Uploaded! Parsing your resume…</p>
          <p className="mt-1 text-sm text-[#2a1a10]/50">
            {parseStatus === "queued" && "In queue…"}
            {parseStatus === "processing" && "Extracting content…"}
            {parseStatus === "failed" && "Parsing failed. Please try again."}
            {parseStatus === "failed_to_enqueue" && "Failed to start. Please try again."}
            {(!parseStatus || parseStatus === "queued") && "This usually takes 10–30 seconds."}
          </p>
        </div>
        {(parseStatus === "failed" || parseStatus === "failed_to_enqueue") && (
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-[#2a1a10]/15 px-4 py-2 text-sm text-[#2a1a10]/70 hover:border-[#2a1a10]/30 transition"
          >
            Try again
          </button>
        )}
        {!parseStatus && (
          <div className="flex items-center gap-2 text-sm text-[#2a1a10]/40">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
            Processing…
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={cn(
          "relative flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed p-12 text-center transition-colors",
          dragOver
            ? "border-[#5a3825] bg-[#5a3825]/5"
            : "border-[#2a1a10]/15 bg-white/40 hover:border-[#2a1a10]/30 hover:bg-white/60",
        )}
      >
        <div
          className="grid size-14 place-items-center rounded-2xl shadow-sm"
          style={{ background: `linear-gradient(135deg, ${TINT}20, ${TINT_SOFT}20)` }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={TINT} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 16 12 12 8 16"/>
            <line x1="12" y1="12" x2="12" y2="21"/>
            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
          </svg>
        </div>
        <div>
          <p className="font-medium text-[#2a1a10]">Drop your resume PDF here</p>
          <p className="mt-1 text-sm text-[#2a1a10]/50">PDF only · Max 5 MB</p>
        </div>

        <label className="cursor-pointer">
          <span
            className="rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] shadow-sm transition hover:-translate-y-0.5"
            style={{ background: TINT }}
          >
            {state.status === "uploading" ? "Uploading…" : "Choose file"}
          </span>
          <input
            type="file"
            accept="application/pdf"
            className="sr-only"
            disabled={state.status === "uploading"}
            onChange={onInputChange}
          />
        </label>

        {state.status === "uploading" && (
          <div className="w-full max-w-xs">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2a1a10]/10">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${state.progress}%`, background: TINT }}
              />
            </div>
          </div>
        )}
      </div>

      {state.status === "error" && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      )}
    </div>
  );
}
