"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

export type UploadState =
  | { status: "idle" }
  | { status: "encoding" }
  | { status: "uploading" }
  | { status: "done"; uploadId: string }
  | { status: "error"; message: string };

export function useUpload() {
  const [state, setState] = useState<UploadState>({ status: "idle" });

  const uploadMutation = trpc.upload.resume.useMutation({
    onSuccess({ uploadId }) {
      setState({ status: "done", uploadId });
    },
    onError(err) {
      setState({ status: "error", message: err.message });
    },
  });

  async function upload(file: File) {
    setState({ status: "encoding" });
    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = "";
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const fileBase64 = btoa(binary);
      setState({ status: "uploading" });
      uploadMutation.mutate({
        fileName: file.name,
        contentType: file.type || "application/pdf",
        fileBase64,
      });
    } catch {
      setState({ status: "error", message: "Failed to read file" });
    }
  }

  function reset() {
    setState({ status: "idle" });
  }

  return { state, upload, reset };
}
