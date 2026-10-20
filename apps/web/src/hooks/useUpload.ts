"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

export type UploadState =
  | { status: "idle" }
  | { status: "uploading" }
  | { status: "queued"; uploadId: string }
  | { status: "error"; message: string };

export function useUpload() {
  const [state, setState] = useState<UploadState>({ status: "idle" });

  const mutation = trpc.upload.resume.useMutation({
    onSuccess(data) {
      setState({ status: "queued", uploadId: data.uploadId });
    },
    onError(err) {
      setState({ status: "error", message: err.message });
    },
  });

  async function upload(file: File) {
    setState({ status: "uploading" });
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const fileBase64 = btoa(bin);
    mutation.mutate({
      fileName: file.name,
      contentType: file.type || "application/pdf",
      fileBase64,
    });
  }

  function reset() {
    setState({ status: "idle" });
  }

  return { state, upload, reset };
}
