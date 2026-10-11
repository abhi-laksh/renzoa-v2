"use client";

import { useCallback } from "react";
import { trpc } from "@/lib/trpc/client";

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Could not read file"));
        return;
      }
      const commaIndex = result.indexOf(",");
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function useUpload() {
  const mutation = trpc.upload.resume.useMutation();
  const { mutateAsync } = mutation;

  const upload = useCallback(
    async (file: File): Promise<{ uploadId: string }> => {
      const fileBase64 = await readFileAsBase64(file);
      return mutateAsync({
        fileName: file.name,
        contentType: file.type || "application/pdf",
        fileBase64,
      });
    },
    [mutateAsync],
  );

  return {
    upload,
    isUploading: mutation.isPending,
    error: mutation.error?.message ?? null,
  };
}
