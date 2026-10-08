"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

export type UploadState =
  | { status: "idle" }
  | { status: "reading" }
  | { status: "uploading" }
  | { status: "done"; uploadId: string }
  | { status: "error"; message: string };

export function useUpload() {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const uploadMut = trpc.upload.resume.useMutation({
    onSuccess({ uploadId }) {
      setState({ status: "done", uploadId });
    },
    onError(err) {
      setState({ status: "error", message: err.message });
    },
  });

  async function uploadFile(file: File) {
    if (file.type !== "application/pdf") {
      setState({ status: "error", message: "Only PDF files are supported." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setState({ status: "error", message: "File must be under 5 MB." });
      return;
    }
    setState({ status: "reading" });
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const fileBase64 = btoa(binary);
      setState({ status: "uploading" });
      uploadMut.mutate({
        fileName: file.name,
        contentType: file.type,
        fileBase64,
      });
    } catch {
      setState({ status: "error", message: "Failed to read the file." });
    }
  }

  function reset() {
    setState({ status: "idle" });
  }

  return { state, uploadFile, reset };
}
