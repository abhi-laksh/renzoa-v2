"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ResumeUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const uploadMut = trpc.upload.resume.useMutation({
    onSuccess(data) {
      router.push(`/resumes?uploadId=${data.uploadId}`);
    },
    onError(err) {
      setError(err.message ?? "Upload failed. Please try again.");
      setUploading(false);
    },
  });

  const handleFile = async (file: File) => {
    if (!file.type.includes("pdf")) {
      setError("Only PDF files are supported.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File must be under 5 MB.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const fileBase64 = await fileToBase64(file);
      uploadMut.mutate({
        fileName: file.name,
        contentType: file.type,
        fileBase64,
      });
    } catch {
      setError("Failed to read file.");
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div>
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-8 py-14 text-center transition cursor-pointer ${
          dragging
            ? "border-[#c89a6a] bg-[#fdf7ef]"
            : "border-[#2a1a10]/20 bg-white hover:border-[#c89a6a]/60 hover:bg-[#fdf7ef]/60"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={onInputChange}
        />
        <div className="text-4xl mb-3">📤</div>
        <p className="font-semibold text-[#2a1a10]">
          {uploading ? "Uploading…" : "Drop your resume PDF here"}
        </p>
        <p className="mt-1 text-sm text-[#2a1a10]/55">or click to browse · PDF only · max 5 MB</p>
        {!uploading && (
          <button
            type="button"
            className="mt-5 rounded-full px-6 py-2 text-sm font-semibold text-[#f5ecdc]"
            style={{ background: "#5a3825" }}
            onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
          >
            Choose file
          </button>
        )}
        {uploading && (
          <div className="mt-4 h-1.5 w-48 rounded-full bg-[#2a1a10]/10 overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-[#c89a6a] animate-pulse" />
          </div>
        )}
      </div>
      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
    </div>
  );
}
