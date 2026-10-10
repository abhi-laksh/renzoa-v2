"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // strip the data URL prefix: "data:application/pdf;base64,..."
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = () => reject(new Error("FileReader failed"));
    reader.readAsDataURL(file);
  });
}

export function ResumeUploader() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const uploadMutation = trpc.upload.resume.useMutation({
    onSuccess({ uploadId }) {
      router.push(`/resumes?uploadId=${uploadId}`);
    },
    onError(err) {
      setLocalError(err.message);
    },
  });

  const handleFile = useCallback(
    async (file: File) => {
      setLocalError(null);

      if (file.type !== "application/pdf") {
        setLocalError("Please upload a PDF file.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setLocalError(`File is too large. Max size is ${MAX_FILE_SIZE / 1024 / 1024} MB.`);
        return;
      }

      try {
        const fileBase64 = await fileToBase64(file);
        uploadMutation.mutate({
          fileName: file.name,
          contentType: file.type,
          fileBase64,
        });
      } catch {
        setLocalError("Failed to read file. Please try again.");
      }
    },
    [uploadMutation],
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const isPending = uploadMutation.isPending;

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !isPending && fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!isPending) fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={[
          "cursor-pointer rounded-xl border-2 border-dashed px-8 py-16 text-center transition",
          dragging
            ? "border-[var(--primary)] bg-[var(--primary)]/5"
            : "border-[var(--border)] hover:border-[var(--accent)]",
          isPending ? "pointer-events-none opacity-60" : "",
        ].join(" ")}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={onInputChange}
          disabled={isPending}
        />

        {isPending ? (
          <div className="space-y-2">
            <div className="mx-auto size-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]" />
            <p className="text-sm text-[var(--muted)]">Uploading…</p>
          </div>
        ) : (
          <>
            <svg
              className="mx-auto mb-4 size-10 text-[var(--muted)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-sm font-medium text-[var(--fg)]">
              Drop your resume PDF here
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              or click to browse — PDF only, max 5 MB
            </p>
          </>
        )}
      </div>

      {(localError ?? uploadMutation.error) && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {localError ?? uploadMutation.error?.message}
        </p>
      )}
    </div>
  );
}
