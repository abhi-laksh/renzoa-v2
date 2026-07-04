"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // strip "data:...;base64," prefix
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ResumeUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const upload = trpc.upload.resume.useMutation({
    onSuccess() {
      router.push("/resumes?uploaded=1");
    },
  });

  async function handleFile(file: File) {
    setFileError(null);
    if (file.type !== "application/pdf") {
      setFileError("Only PDF files are supported.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setFileError("File is too large. Maximum size is 5 MB.");
      return;
    }
    const fileBase64 = await fileToBase64(file);
    upload.mutate({
      fileName: file.name,
      contentType: file.type,
      fileBase64,
    });
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
          dragOver
            ? "border-[#5a3825] bg-[#5a3825]/8"
            : "border-[#d9c9ad] bg-[#fbf6ea]/60 hover:border-[#5a3825]/50 hover:bg-[#fbf6ea]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={onInputChange}
          disabled={upload.isPending}
        />
        {upload.isPending ? (
          <div className="space-y-2">
            <div className="mx-auto size-8 animate-spin rounded-full border-2 border-[#d9c9ad] border-t-[#5a3825]" />
            <p className="text-sm text-[#2a1a10]/60">Uploading…</p>
          </div>
        ) : (
          <>
            <div className="mx-auto mb-3 grid size-10 place-items-center rounded-full border border-[#d9c9ad] bg-white/70">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
                <path d="M9 12V4M9 4 L5.5 7.5M9 4 L12.5 7.5" stroke="#5a3825" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 14h14" stroke="#d9c9ad" strokeWidth="1.25" strokeLinecap="round" />
              </svg>
            </div>
            <p className="text-sm font-medium text-[#2a1a10]">
              Drop your PDF here, or <span style={{ color: TINT }}>browse</span>
            </p>
            <p className="mt-1 text-xs text-[#2a1a10]/45">PDF only · max 5 MB</p>
          </>
        )}
      </div>

      {(fileError ?? upload.error) && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {fileError ?? upload.error?.message}
        </div>
      )}
    </div>
  );
}
