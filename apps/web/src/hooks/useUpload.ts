"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

export type UploadState =
  | { phase: "idle" }
  | { phase: "uploading" }
  | { phase: "done"; uploadId: string }
  | { phase: "error"; message: string };

export function useUpload() {
  const [state, setState] = useState<UploadState>({ phase: "idle" });

  const mutation = trpc.upload.resume.useMutation({
    onSuccess(data) {
      setState({ phase: "done", uploadId: data.uploadId });
    },
    onError(err) {
      setState({ phase: "error", message: err.message });
    },
  });

  async function upload(file: File) {
    setState({ phase: "uploading" });
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const fileBase64 = btoa(binary);
    mutation.mutate({
      fileName: file.name,
      contentType: file.type || "application/pdf",
      fileBase64,
    });
  }

  function reset() {
    setState({ phase: "idle" });
    mutation.reset();
  }

  return { state, upload, reset };
}
