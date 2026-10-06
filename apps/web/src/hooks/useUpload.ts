"use client";

import { useRef, useState } from "react";
import { getApiUrl, getStoredToken } from "@/lib/trpc/links";

export interface UploadProgress {
  uploadId: string | null;
  progress: number;
  error: string | null;
  isPending: boolean;
}

export function useUpload() {
  const [state, setState] = useState<UploadProgress>({
    uploadId: null,
    progress: 0,
    error: null,
    isPending: false,
  });
  const abortRef = useRef<AbortController | null>(null);

  async function uploadPdf(file: File): Promise<string | null> {
    setState({ uploadId: null, progress: 0, error: null, isPending: true });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = "";
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
      const fileBase64 = btoa(binary);

      setState((s) => ({ ...s, progress: 30 }));

      const token = getStoredToken();
      const res = await fetch(`${getApiUrl()}/trpc/upload.resume`, {
        method: "POST",
        credentials: "include",
        signal: controller.signal,
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          json: {
            fileName: file.name,
            contentType: file.type || "application/pdf",
            fileBase64,
          },
        }),
      });

      setState((s) => ({ ...s, progress: 80 }));

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg = (body as { error?: { message?: string } } | null)?.error?.message ?? "Upload failed";
        setState({ uploadId: null, progress: 0, error: msg, isPending: false });
        return null;
      }

      const json = await res.json() as { result?: { data?: { json?: { uploadId?: string } } } };
      const uploadId = json?.result?.data?.json?.uploadId ?? null;

      if (!uploadId) {
        setState({ uploadId: null, progress: 0, error: "No upload ID returned", isPending: false });
        return null;
      }

      setState({ uploadId, progress: 100, error: null, isPending: false });
      return uploadId;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setState({ uploadId: null, progress: 0, error: "Upload cancelled", isPending: false });
        return null;
      }
      const msg = err instanceof Error ? err.message : "Upload failed";
      setState({ uploadId: null, progress: 0, error: msg, isPending: false });
      return null;
    }
  }

  function cancel() {
    abortRef.current?.abort();
  }

  return { ...state, uploadPdf, cancel };
}
