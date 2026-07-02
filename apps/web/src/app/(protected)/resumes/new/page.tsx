"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

type Phase = "idle" | "uploading" | "parsing" | "done" | "error";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Unexpected file read result"));
        return;
      }
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function NewResumePage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [uploadId, setUploadId] = useState<string | null>(null);
  const [pollingEnabled, setPollingEnabled] = useState(false);

  const uploadMutation = trpc.upload.resume.useMutation();

  const statusQuery = trpc.resume.status.useQuery(
    { uploadId: uploadId ?? "" },
    {
      enabled: pollingEnabled && !!uploadId,
      refetchInterval: pollingEnabled ? 2000 : false,
      refetchOnWindowFocus: false,
    },
  );

  const statusData = statusQuery.data;
  const statusError = statusQuery.error;

  useEffect(() => {
    if (!pollingEnabled || !statusData) return;

    if (statusData.status === "parsed") {
      setPollingEnabled(false);
      setPhase("done");
      router.push("/resumes");
      return;
    }
    if (
      statusData.status === "failed" ||
      statusData.status === "failed_to_enqueue"
    ) {
      setPollingEnabled(false);
      setPhase("error");
      setErrorMessage("We couldn't parse this PDF. Please try a different file.");
    }
  }, [pollingEnabled, statusData, router]);

  useEffect(() => {
    if (!pollingEnabled || !statusError) return;
    setPollingEnabled(false);
    setPhase("error");
    setErrorMessage(statusError.message || "Failed to check parse status.");
  }, [pollingEnabled, statusError]);

  const handleFile = useCallback(
    async (file: File) => {
      setErrorMessage(null);

      if (file.type !== "application/pdf") {
        setPhase("error");
        setFileName(file.name);
        setErrorMessage("Only PDF files are supported.");
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setPhase("error");
        setFileName(file.name);
        setErrorMessage("File is too large. Maximum size is 5 MB.");
        return;
      }

      setFileName(file.name);
      setPhase("uploading");

      try {
        const fileBase64 = await fileToBase64(file);
        const { uploadId: newUploadId } = await uploadMutation.mutateAsync({
          fileBase64,
          fileName: file.name,
          contentType: file.type || "application/pdf",
        });

        setUploadId(newUploadId);
        setPhase("parsing");
        setPollingEnabled(true);
      } catch (err) {
        setPhase("error");
        setErrorMessage(
          err instanceof Error ? err.message : "Upload failed. Please try again.",
        );
      }
    },
    [uploadMutation],
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const reset = () => {
    setPhase("idle");
    setFileName(null);
    setErrorMessage(null);
    setUploadId(null);
    setPollingEnabled(false);
  };

  const isBusy = phase === "uploading" || phase === "parsing";

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-12">
      <Link
        href="/resumes"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
      >
        <ChevronLeftIcon className="size-4" />
        Back to resumes
      </Link>

      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-fg">
        Upload Resume
      </h1>
      <p className="mt-1 text-sm text-muted">
        Drop in a PDF and we&apos;ll turn it into an editable, structured resume.
      </p>

      <div className="mt-8">
        {phase === "idle" || phase === "error" ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed bg-surface px-6 py-14 text-center transition-colors ${
              isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary"
            }`}
          >
            <div className="grid size-14 place-items-center rounded-full bg-bg text-primary">
              <UploadIcon className="size-7" />
            </div>
            <p className="mt-5 text-base font-medium text-fg">
              Drag &amp; drop your PDF here
            </p>
            <p className="mt-1 text-sm text-muted">
              or{" "}
              <span className="font-medium text-primary underline underline-offset-2">
                browse files
              </span>
            </p>
            <p className="mt-4 text-xs text-muted">PDF only &middot; up to 5 MB</p>

            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={onInputChange}
            />
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-surface px-6 py-10">
            <div className="flex items-center gap-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-bg text-primary">
                {phase === "done" ? (
                  <CheckIcon className="size-6" />
                ) : (
                  <DocumentIcon className="size-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg">
                  {fileName ?? "resume.pdf"}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {phase === "uploading" && "Uploading…"}
                  {phase === "parsing" && "Parsing your resume…"}
                  {phase === "done" && "Parsed! Redirecting…"}
                </p>
              </div>
              {isBusy && <Spinner className="size-5 shrink-0 text-primary" />}
            </div>

            <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-border/40">
              <div
                className={`h-full rounded-full bg-primary transition-all duration-500 ${
                  phase === "uploading"
                    ? "w-1/3"
                    : phase === "parsing"
                      ? "w-2/3"
                      : "w-full"
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {phase === "error" && errorMessage && (
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-surface px-4 py-3">
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-accent" />
          <div className="flex-1">
            <p className="text-sm font-medium text-fg">Upload failed</p>
            <p className="mt-0.5 text-sm text-muted">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-fg transition-colors hover:bg-bg"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

function Spinner({ className }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className ?? ""}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
