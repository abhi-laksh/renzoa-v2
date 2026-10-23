"use client";

export const dynamic = "force-dynamic";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";

const MAX_BYTES = 5 * 1024 * 1024;

export default function NewResumePage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = trpc.upload.resume.useMutation({
    onSuccess({ uploadId }) {
      router.replace(`/resumes?uploadId=${uploadId}`);
    },
    onError(err) {
      setError(err.message);
    },
  });

  function handleFile(f: File) {
    if (f.size > MAX_BYTES) {
      setError("File is too large (max 5 MB).");
      setFile(null);
      return;
    }
    setError(null);
    setFile(f);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const fileBase64 = btoa(binary);
    upload.mutate({
      fileName: file.name,
      contentType: file.type || "application/pdf",
      fileBase64,
    });
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/resumes" className="text-sm text-neutral-500 hover:text-neutral-800 transition">
          ← Resumes
        </Link>
        <span className="text-neutral-300">/</span>
        <span className="text-sm font-medium text-neutral-900">New resume</span>
      </div>

      <h1 className="text-2xl font-semibold text-neutral-900">Upload a resume PDF</h1>
      <p className="mt-2 text-sm text-neutral-500">We'll parse it and structure the content for you.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 hover:border-neutral-400 transition"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          {file ? (
            <div className="text-center">
              <p className="font-medium text-neutral-900">{file.name}</p>
              <p className="mt-1 text-xs text-neutral-500">{(file.size / 1024).toFixed(0)} KB</p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-sm font-medium text-neutral-700">Click or drag a PDF here</p>
              <p className="mt-1 text-xs text-neutral-400">Max 5 MB</p>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!file || upload.isPending}
          className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 transition"
        >
          {upload.isPending ? "Uploading…" : "Upload resume"}
        </button>
      </form>
    </main>
  );
}
