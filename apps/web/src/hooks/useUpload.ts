"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

export interface UploadState {
  status: "idle" | "encoding" | "uploading" | "done" | "error";
  uploadId: string | null;
  error: string | null;
}

export function useUpload() {
  const [state, setState] = useState<UploadState>({
    status: "idle",
    uploadId: null,
    error: null,
  });

  const uploadMut = trpc.upload.resume.useMutation({
    onSuccess(data) {
      setState({ status: "done", uploadId: data.uploadId, error: null });
    },
    onError(err) {
      setState((s) => ({ ...s, status: "error", error: err.message }));
    },
  });

  async function upload(file: File) {
    setState({ status: "encoding", uploadId: null, error: null });
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]!);
      }
      const fileBase64 = btoa(binary);
      setState((s) => ({ ...s, status: "uploading" }));
      uploadMut.mutate({
        fileName: file.name,
        contentType: file.type || "application/pdf",
        fileBase64,
      });
    } catch {
      setState({ status: "error", uploadId: null, error: "Failed to read file" });
    }
  }

  function reset() {
    setState({ status: "idle", uploadId: null, error: null });
  }

  return { state, upload, reset, isPending: uploadMut.isPending };
}
