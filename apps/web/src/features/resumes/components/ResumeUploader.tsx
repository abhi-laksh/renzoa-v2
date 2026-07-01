"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ["application/pdf"];

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export function ResumeUploader() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadMutation = trpc.upload.resume.useMutation({
    onSuccess({ uploadId }) {
      utils.resume.list.invalidate();
      router.push(`/resumes?uploaded=${uploadId}`);
    },
    onError(err) {
      setError(err.message);
    },
  });

  async function handleFile(file: File) {
    setError(null);
    if (!ACCEPT.includes(file.type)) {
      setError("Only PDF files are accepted.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File is too large. Maximum size is 5 MB.");
      return;
    }
    const buf = await file.arrayBuffer();
    uploadMutation.mutate({
      fileName: file.name,
      contentType: file.type,
      fileBase64: toBase64(buf),
    });
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        disabled={uploadMutation.isPending}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-8 py-14 text-center transition",
          dragging
            ? "border-[#5a3825] bg-[#5a3825]/5"
            : "border-[#2a1a10]/20 bg-white/40 hover:border-[#5a3825]/50 hover:bg-white/60",
          uploadMutation.isPending && "cursor-wait opacity-60",
        )}
      >
        <span className="text-4xl">{uploadMutation.isPending ? "⏳" : "📤"}</span>
        <div>
          <p className="font-medium text-[#2a1a10]">
            {uploadMutation.isPending ? "Uploading…" : "Drop your resume PDF here"}
          </p>
          <p className="mt-1 text-sm text-[#2a1a10]/60">or click to browse — max 5 MB</p>
        </div>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={onInputChange}
        className="hidden"
      />

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>
      )}
    </div>
  );
}
