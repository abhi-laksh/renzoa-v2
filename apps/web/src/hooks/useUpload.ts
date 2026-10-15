"use client";

import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc/client";

export type UploadState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "success"; uploadId: string }
  | { status: "error"; message: string };

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // strip the data:<mime>;base64, prefix
      const base64 = result.split(",")[1];
      if (!base64) return reject(new Error("Failed to read file"));
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function useUpload() {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const uploadMut = trpc.upload.resume.useMutation({
    onSuccess(data) {
      setState({ status: "success", uploadId: data.uploadId });
    },
    onError(err) {
      setState({ status: "error", message: err.message });
    },
  });

  async function upload(file: File) {
    if (file.type !== "application/pdf") {
      setState({ status: "error", message: "Only PDF files are supported" });
      return;
    }
    const MAX = 5 * 1024 * 1024;
    if (file.size > MAX) {
      setState({ status: "error", message: "File must be smaller than 5 MB" });
      return;
    }

    setState({ status: "uploading", progress: 0 });
    try {
      const fileBase64 = await fileToBase64(file);
      setState({ status: "uploading", progress: 50 });
      uploadMut.mutate({
        fileBase64,
        fileName: file.name,
        contentType: file.type,
      });
    } catch {
      setState({ status: "error", message: "Failed to read file" });
    }
  }

  function reset() {
    abortRef.current?.abort();
    setState({ status: "idle" });
  }

  return { state, upload, reset };
}
