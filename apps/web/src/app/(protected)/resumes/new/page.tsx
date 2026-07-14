"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUpload } from "@/hooks/useUpload";
import { useResumeStatus } from "@/hooks/useResumeStatus";
import { TINT } from "@/components/site/theme";
import Link from "next/link";

function DropZone({ onFile }: { onFile: (f: File) => void }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file?.type === "application/pdf" || file?.name.endsWith(".pdf")) {
        onFile(file);
      }
    },
    [onFile],
  );

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-8 py-16 text-center transition cursor-pointer ${
        dragging ? "border-[#5a3825] bg-[#f5ece0]" : "border-[#d9c9ad] bg-white/40 hover:bg-white/60"
      }`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
        }}
      />
      <div
        className="grid size-12 place-items-center rounded-full text-[#fdf8ec]"
        style={{ background: TINT }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>
      <div className="mt-4 font-medium text-[#2a1a10]">Drop your PDF here</div>
      <div className="mt-1 text-sm text-[#7a6553]">or click to browse · max 5 MB</div>
    </div>
  );
}

function StatusBanner({ status, resumeId }: { status: string | null; resumeId: string | null }) {
  const router = useRouter();

  if (status === "parsed" && resumeId) {
    setTimeout(() => router.replace(`/resumes/${resumeId}`), 1200);
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center text-sm text-green-800">
        <div className="font-semibold">Parsed successfully!</div>
        <div className="mt-1 text-xs text-green-700">Redirecting to your resume…</div>
      </div>
    );
  }

  if (status === "failed" || status === "failed_to_enqueue") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-800">
        <div className="font-semibold">Parsing failed</div>
        <div className="mt-1 text-xs">Please try a different PDF or check the file size.</div>
      </div>
    );
  }

  if (status === "queued" || status === "processing") {
    return (
      <div className="rounded-xl border border-[#d9c9ad] bg-white/60 p-4 text-center text-sm text-[#7a6553]">
        <div className="flex items-center justify-center gap-2">
          <span className="size-2 animate-pulse rounded-full" style={{ background: TINT }} />
          <span className="font-medium">Parsing your resume…</span>
        </div>
        <div className="mt-1 text-xs">This usually takes 10–30 seconds.</div>
      </div>
    );
  }

  return null;
}

export default function NewResumePage() {
  const { state, upload } = useUpload();
  const { uploadStatus, resumeId, isParsed } = useResumeStatus(
    state.status === "done" ? state.uploadId : null,
  );

  const showDropZone = state.status === "idle" || state.status === "error";

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center gap-2 text-sm text-[#7a6553]">
        <Link href="/resumes" className="hover:text-[#2a1a10]">Resumes</Link>
        <span>/</span>
        <span className="text-[#2a1a10]">New</span>
      </div>

      <h1 className="mt-4 text-2xl font-semibold text-[#2a1a10]">Upload your resume</h1>
      <p className="mt-1 text-sm text-[#7a6553]">
        Upload a PDF and we&apos;ll parse it into structured data for tailoring.
      </p>

      <div className="mt-8 space-y-4">
        {showDropZone && (
          <DropZone onFile={(f) => upload(f)} />
        )}

        {(state.status === "encoding" || state.status === "uploading") && (
          <div className="rounded-xl border border-[#d9c9ad] bg-white/60 p-4 text-center text-sm text-[#7a6553]">
            <div className="flex items-center justify-center gap-2">
              <span className="size-2 animate-pulse rounded-full" style={{ background: TINT }} />
              <span className="font-medium">
                {state.status === "encoding" ? "Preparing file…" : "Uploading…"}
              </span>
            </div>
          </div>
        )}

        {state.status === "done" && !isParsed && (
          <StatusBanner status={uploadStatus} resumeId={resumeId} />
        )}

        {isParsed && resumeId && (
          <StatusBanner status="parsed" resumeId={resumeId} />
        )}

        {state.status === "error" && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {state.error ?? "Upload failed. Please try again."}
          </div>
        )}
      </div>

      <div className="mt-8">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-[#d9c9ad]" />
          <span className="font-mono text-xs uppercase tracking-widest text-[#7a6553]">or</span>
          <span className="h-px flex-1 bg-[#d9c9ad]" />
        </div>
        <div className="mt-5 rounded-2xl border border-dashed border-[#d9c9ad] bg-white/30 p-6 text-center">
          <div className="font-medium text-[#2a1a10]">Import from LinkedIn</div>
          <p className="mt-1 text-sm text-[#7a6553]">
            Go to{" "}
            <Link href="/profile" className="underline underline-offset-2">
              your profile
            </Link>{" "}
            to sync from LinkedIn.
          </p>
        </div>
      </div>
    </div>
  );
}
