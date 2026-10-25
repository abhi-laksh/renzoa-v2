"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const MAX_BYTES = 5 * 1024 * 1024;

export function ResumeUploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const uploadMut = trpc.upload.resume.useMutation({
    onSuccess() {
      router.push("/resumes");
    },
    onError(err) {
      setError(err.message === "FILE_TOO_LARGE" ? "File is too large (max 5 MB)." : err.message);
    },
  });

  function pickFile(f: File) {
    if (f.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("File is too large (max 5 MB).");
      return;
    }
    setError(null);
    setFile(f);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    const buf = await file.arrayBuffer();
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));

    uploadMut.mutate({
      fileName: file.name,
      contentType: file.type || "application/pdf",
      fileBase64: b64,
    });
  }

  const isLoading = uploadMut.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files[0];
          if (f) pickFile(f);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-12 text-center transition ${
          dragging
            ? "border-[#5a3825] bg-[#5a3825]/5"
            : "border-[#d9c9ad] bg-[#fdf8ec] hover:border-[#5a3825]/60 hover:bg-[#fdf8ec]"
        }`}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#c89a6a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        {file ? (
          <span className="text-sm font-medium text-[#2a1a10]">{file.name}</span>
        ) : (
          <>
            <span className="text-sm font-medium text-[#2a1a10]">
              Drop your PDF here, or click to browse
            </span>
            <span className="font-mono text-xs text-[#7a6553]">PDF only · max 5 MB</span>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) pickFile(f);
          }}
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={!file || isLoading}
        className="w-full rounded-lg bg-[#5a3825] px-5 py-3 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isLoading ? "Uploading…" : "Upload & parse resume"}
      </button>
    </form>
  );
}
