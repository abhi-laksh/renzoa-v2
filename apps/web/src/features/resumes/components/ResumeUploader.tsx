"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { cn } from "@/lib/utils";

const MAX_MB = 5;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export function ResumeUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const upload = trpc.upload.resume.useMutation({
    onSuccess() {
      router.push("/resumes");
    },
  });

  function validate(f: File): string | null {
    if (f.type !== "application/pdf") return "Only PDF files are accepted";
    if (f.size > MAX_BYTES) return `File must be under ${MAX_MB} MB`;
    return null;
  }

  function select(f: File) {
    const err = validate(f);
    if (err) {
      setLocalError(err);
      setFile(null);
    } else {
      setLocalError(null);
      setFile(f);
    }
  }

  async function handleUpload() {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      if (!base64) return;
      await upload.mutateAsync({
        fileBase64: base64,
        fileName: file.name,
        contentType: "application/pdf",
      });
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files[0];
          if (f) select(f);
        }}
        className={cn(
          "flex w-full flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 transition",
          dragging
            ? "border-[var(--primary)] bg-[var(--primary)]/5"
            : "border-[var(--border)] hover:border-[var(--accent)]",
        )}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--muted)]">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <div className="text-center">
          <p className="text-sm font-medium text-[var(--fg)]">
            {file ? file.name : "Drop PDF here or click to browse"}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">PDF only, max {MAX_MB} MB</p>
        </div>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) select(f);
        }}
      />

      {localError && (
        <p className="text-sm text-red-600">{localError}</p>
      )}

      {upload.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          {upload.error.message}
        </p>
      )}

      {file && (
        <button
          type="button"
          onClick={handleUpload}
          disabled={upload.isPending}
          className="rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
        >
          {upload.isPending ? "Uploading…" : "Upload resume"}
        </button>
      )}
    </div>
  );
}
