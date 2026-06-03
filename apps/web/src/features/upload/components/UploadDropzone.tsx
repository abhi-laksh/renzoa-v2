"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { CheckCircle2, FileUp, Loader2, UploadCloud, XCircle } from "lucide-react";
import { useUploadResume } from "../hooks/useUploads";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46]; // "%PDF"

type LocalStatus =
  | { kind: "idle" }
  | { kind: "validating"; fileName: string }
  | { kind: "uploading"; fileName: string }
  | { kind: "queued"; fileName: string; uploadId: string }
  | { kind: "error"; message: string };

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("FILE_READ_FAILED"));
    reader.onload = () => {
      const result = reader.result;
      if (result instanceof ArrayBuffer) resolve(result);
      else reject(new Error("FILE_READ_FAILED"));
    };
    reader.readAsArrayBuffer(file);
  });
}

function hasPdfMagicBytes(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 4) return false;
  const view = new Uint8Array(buffer, 0, 4);
  return PDF_MAGIC.every((b, i) => view[i] === b);
}

function mapErrorMessage(raw: string | undefined): string {
  switch (raw) {
    case "INVALID_FILE_TYPE":
      return "Only PDF files allowed";
    case "FILE_TOO_LARGE":
      return "Max 5MB";
    case "INVALID_BASE64":
      return "We couldn't read that file. Try again.";
    case "INTERNAL_ERROR":
      return "Upload failed. Please try again.";
    default:
      return raw && raw.length > 0 ? raw : "Upload failed. Please try again.";
  }
}

export function UploadDropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<LocalStatus>({ kind: "idle" });
  const [isDragOver, setIsDragOver] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const mutation = useUploadResume();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const busy = status.kind === "validating" || status.kind === "uploading";

  const handleFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;

      setStatus({ kind: "validating", fileName: file.name });

      // Quick client-side guards before reading bytes.
      if (file.type && file.type !== "application/pdf") {
        setStatus({ kind: "error", message: "Only PDF files allowed" });
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setStatus({ kind: "error", message: "Max 5MB" });
        return;
      }

      let buffer: ArrayBuffer;
      try {
        buffer = await readFileAsArrayBuffer(file);
      } catch {
        setStatus({ kind: "error", message: "We couldn't read that file. Try again." });
        return;
      }

      if (!hasPdfMagicBytes(buffer)) {
        setStatus({ kind: "error", message: "Only PDF files allowed" });
        return;
      }

      if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
        setStatus({ kind: "error", message: "Max 5MB" });
        return;
      }

      setStatus({ kind: "uploading", fileName: file.name });

      try {
        const fileBase64 = arrayBufferToBase64(buffer);
        const result = await mutation.mutateAsync({
          fileName: file.name,
          contentType: "application/pdf",
          fileBase64,
        });
        setStatus({ kind: "queued", fileName: file.name, uploadId: result.uploadId });
      } catch (err) {
        const trpcErr = err as { data?: { code?: string }; message?: string };
        if (trpcErr?.data?.code === "UNAUTHORIZED") {
          router.push("/login");
          return;
        }
        setStatus({
          kind: "error",
          message: mapErrorMessage(trpcErr?.message),
        });
      }
    },
    [mutation, router],
  );

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    void handleFile(file);
    // Allow re-selecting the same file.
    event.target.value = "";
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    if (busy) return;
    const file = event.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (busy) return;
    setIsDragOver(true);
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const openPicker = () => {
    if (busy) return;
    inputRef.current?.click();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  };

  const ariaLiveMessage = useMemo(() => {
    switch (status.kind) {
      case "validating":
        return `Validating ${status.fileName}`;
      case "uploading":
        return `Uploading ${status.fileName}`;
      case "queued":
        return `Upload queued: ${status.fileName}`;
      case "error":
        return `Upload error: ${status.message}`;
      default:
        return "";
    }
  }, [status]);

  const showSpinner = busy && !prefersReducedMotion;

  return (
    <div className="flex flex-col gap-4">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a PDF resume. Drag and drop a file, or press Enter to browse."
        aria-disabled={busy}
        onClick={openPicker}
        onKeyDown={onKeyDown}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={[
          "group relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-200 ease-out",
          "focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30",
          isDragOver
            ? "border-[#6366F1] bg-[#EEF2FF]"
            : "border-[#C7D2FE] bg-white hover:border-[#6366F1] hover:bg-[#F5F3FF]",
          busy ? "pointer-events-none opacity-70" : "",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={onInputChange}
          className="sr-only"
          aria-label="Choose a PDF file"
          tabIndex={-1}
        />
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF2FF] text-[#6366F1]">
          {showSpinner ? (
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden />
          ) : (
            <UploadCloud className="h-7 w-7" aria-hidden />
          )}
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-base font-semibold text-[#1E1B4B]">
            {busy ? "Working on it…" : "Drop your resume here"}
          </p>
          <p className="text-sm text-[#475569]">
            PDF only, max 5MB.{" "}
            <span className="font-medium text-[#6366F1] underline-offset-2 group-hover:underline">
              Browse files
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openPicker();
          }}
          disabled={busy}
          className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#10B981] px-5 py-3 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-90 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#10B981]/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {showSpinner ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <FileUp className="h-4 w-4" aria-hidden />
          )}
          {busy ? "Uploading…" : "Choose PDF"}
        </button>
      </div>

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {ariaLiveMessage}
      </div>

      {status.kind === "uploading" && (
        <p className="text-sm text-[#475569]">
          Uploading <span className="font-medium text-[#1E1B4B]">{status.fileName}</span>…
        </p>
      )}

      {status.kind === "queued" && (
        <div
          className="flex items-start gap-3 rounded-lg border border-[#10B981]/30 bg-[#ECFDF5] px-4 py-3 text-sm text-[#065F46]"
          role="status"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div className="flex flex-col">
            <span className="font-semibold">Queued for parsing</span>
            <span className="text-[#047857]">
              {status.fileName} · upload {status.uploadId}
            </span>
          </div>
        </div>
      )}

      {status.kind === "error" && (
        <div
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div className="flex flex-col">
            <span className="font-semibold">Upload failed</span>
            <span>{status.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
