"use client";

import { useState, useCallback } from "react";
import { trpc } from "@/lib/trpc/client";

export type UploadState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "success"; uploadId: string }
  | { status: "error"; message: string };

export function useUpload() {
  const [state, setState] = useState<UploadState>({ status: "idle" });

  const mutation = trpc.upload.resume.useMutation({
    onSuccess(data) {
      setState({ status: "success", uploadId: data.uploadId });
    },
    onError(err) {
      setState({ status: "error", message: err.message });
    },
  });

  const upload = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf") {
        setState({ status: "error", message: "Only PDF files are supported." });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setState({ status: "error", message: "File must be under 5 MB." });
        return;
      }

      setState({ status: "uploading", progress: 0 });

      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const fileBase64 = btoa(binary);

      setState({ status: "uploading", progress: 50 });

      mutation.mutate({
        fileName: file.name,
        contentType: file.type,
        fileBase64,
      });
    },
    [mutation],
  );

  const reset = useCallback(() => setState({ status: "idle" }), []);

  return { state, upload, reset, isPending: mutation.isPending };
}
