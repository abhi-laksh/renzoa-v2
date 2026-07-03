"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

export type UploadState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "done"; uploadId: string }
  | { status: "error"; message: string };

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function useUpload() {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const uploadMut = trpc.upload.resume.useMutation();

  async function upload(file: File) {
    setState({ status: "uploading", progress: 0 });
    try {
      const fileBase64 = await fileToBase64(file);
      setState({ status: "uploading", progress: 50 });
      const result = await uploadMut.mutateAsync({
        fileBase64,
        fileName: file.name,
        contentType: file.type || "application/pdf",
      });
      setState({ status: "done", uploadId: result.uploadId });
      return result.uploadId;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setState({ status: "error", message: msg });
      return null;
    }
  }

  function reset() {
    setState({ status: "idle" });
  }

  return { state, upload, reset };
}
