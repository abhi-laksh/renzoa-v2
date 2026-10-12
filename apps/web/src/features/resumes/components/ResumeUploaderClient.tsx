"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

type UploadPhase = "idle" | "uploading" | "polling" | "error";

export function ResumeUploaderClient() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const uploadMut = trpc.upload.resume.useMutation({
    onSuccess(data) {
      setUploadId(data.uploadId);
      setPhase("polling");
    },
    onError(err) {
      setErrorMsg(err.message);
      setPhase("error");
    },
  });

  const { data: statusData } = trpc.resume.status.useQuery(
    { uploadId: uploadId ?? "" },
    {
      enabled: phase === "polling" && !!uploadId,
      refetchInterval: (query) => {
        const s = query.state.data?.status;
        if (s === "parsed" || s === "failed" || s === "failed_to_enqueue") return false;
        return 2000;
      },
    },
  );

  useEffect(() => {
    if (!statusData) return;
    if (statusData.status === "parsed") {
      router.push("/resumes");
    } else if (statusData.status === "failed" || statusData.status === "failed_to_enqueue") {
      setErrorMsg("Parsing failed. Please try again.");
      setPhase("error");
    }
  }, [statusData, router]);

  async function handleFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Only PDF files are supported.");
      setPhase("error");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrorMsg("File is too large (max 5 MB).");
      setPhase("error");
      return;
    }

    setPhase("uploading");
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadMut.mutate({
        fileName: file.name,
        contentType: "application/pdf",
        fileBase64: base64,
      });
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  const isProcessing = phase === "uploading" || phase === "polling";

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !isProcessing && fileRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
        className={cn(
          "flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition",
          dragOver
            ? "border-[#5a3825] bg-[#5a3825]/5"
            : "border-[#2a1a10]/20 bg-white/35 hover:bg-white/55",
          isProcessing && "cursor-not-allowed opacity-60",
        )}
      >
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          disabled={isProcessing}
        />
        {phase === "uploading" && (
          <>
            <div
              className="size-10 animate-spin rounded-full border-4 border-[#2a1a10]/10"
              style={{ borderTopColor: TINT }}
            />
            <p className="text-sm text-[#2a1a10]/70">Uploading…</p>
          </>
        )}
        {phase === "polling" && (
          <>
            <div
              className="size-10 animate-spin rounded-full border-4 border-[#2a1a10]/10"
              style={{ borderTopColor: TINT }}
            />
            <p className="text-sm text-[#2a1a10]/70">Parsing your resume…</p>
            <p className="text-xs text-[#2a1a10]/40">This takes about 15–30 seconds</p>
          </>
        )}
        {phase === "idle" && (
          <>
            <div className="text-4xl">📄</div>
            <div>
              <p className="font-semibold">Drop your PDF here</p>
              <p className="mt-1 text-sm text-[#2a1a10]/60">or click to browse · max 5 MB</p>
            </div>
          </>
        )}
      </div>

      {phase === "error" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMsg}
          <button
            type="button"
            onClick={() => { setPhase("idle"); setErrorMsg(""); }}
            className="ml-3 underline"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
