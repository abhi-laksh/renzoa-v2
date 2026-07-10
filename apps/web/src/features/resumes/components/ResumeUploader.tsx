"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { ResumeStatusBadge } from "./ResumeStatusBadge";

const MAX_BYTES = 5 * 1024 * 1024;

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function ResumeUploader() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);

  const uploadMutation = trpc.upload.resume.useMutation({
    onSuccess({ uploadId }) {
      setUploadId(uploadId);
    },
  });

  const statusQuery = trpc.resume.status.useQuery(
    { uploadId: uploadId! },
    {
      enabled: !!uploadId,
      refetchInterval: (query) => {
        const status = query.state.data?.status;
        if (status === "parsed" || status === "failed" || status === "failed_to_enqueue") {
          return false;
        }
        return 2000;
      },
    },
  );

  useEffect(() => {
    const data = statusQuery.data;
    if (data?.status === "parsed" && data.resumeId) {
      router.push(`/resumes/${data.resumeId}`);
    }
  }, [statusQuery.data, router]);

  async function handleFile(file: File) {
    setClientError(null);

    if (file.type !== "application/pdf") {
      setClientError("Only PDF files are accepted.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setClientError("File must be under 5 MB.");
      return;
    }

    const buf = await file.arrayBuffer();
    const fileBase64 = toBase64(buf);

    uploadMutation.mutate({
      fileName: file.name,
      contentType: file.type,
      fileBase64,
    });
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  const isUploading = uploadMutation.isPending;
  const isPolling =
    !!uploadId &&
    statusQuery.data?.status !== "parsed" &&
    statusQuery.data?.status !== "failed" &&
    statusQuery.data?.status !== "failed_to_enqueue";
  const uploadStatus = statusQuery.data?.status;

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#2a1a10]/20 bg-white/50 py-14 text-center transition hover:border-[#5a3825]/40 hover:bg-white/70"
      >
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={handleChange}
          disabled={isUploading || isPolling}
        />
        <p className="text-sm font-medium text-[#2a1a10]/70">
          {isUploading ? "Uploading…" : "Drop PDF here or click to pick"}
        </p>
        <p className="mt-1 text-xs text-[#2a1a10]/40">Max 5 MB · PDF only</p>
      </div>

      {(clientError || uploadMutation.error) && (
        <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {clientError ?? uploadMutation.error?.message}
        </p>
      )}

      {uploadId && uploadStatus && (
        <div className="flex items-center gap-3 rounded-xl border border-[#2a1a10]/10 bg-white/60 px-4 py-3">
          <ResumeStatusBadge status={uploadStatus} />
          <span className="text-sm text-[#2a1a10]/70">
            {uploadStatus === "failed" || uploadStatus === "failed_to_enqueue"
              ? (statusQuery.data?.errorMessage ?? "Something went wrong.")
              : uploadStatus === "parsed"
                ? "Redirecting…"
                : "Processing your resume…"}
          </span>
        </div>
      )}
    </div>
  );
}
