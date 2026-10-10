"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

interface UploadStatusBannerProps {
  uploadId: string;
}

export function UploadStatusBanner({ uploadId }: UploadStatusBannerProps) {
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data, error } = trpc.upload.status.useQuery(
    { uploadId },
    {
      refetchInterval: (query) => {
        const status = query.state.data?.status;
        if (status === "parsed" || status === "failed" || status === "failed_to_enqueue") {
          return false;
        }
        return 3000;
      },
    },
  );

  useEffect(() => {
    if (data?.status === "parsed") {
      utils.resume.list.invalidate();
      router.replace("/resumes");
    }
  }, [data?.status, utils.resume.list, router]);

  if (error) return null;

  const status = data?.status ?? "queued";
  const done = status === "parsed" || status === "failed" || status === "failed_to_enqueue";
  const failed = status === "failed" || status === "failed_to_enqueue";

  return (
    <div
      className={[
        "mb-6 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm",
        failed
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg)]",
      ].join(" ")}
    >
      {!done && (
        <div className="size-4 shrink-0 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]" />
      )}
      <span>
        {failed
          ? "Resume processing failed. Please try uploading again."
          : status === "parsed"
            ? "Resume parsed successfully!"
            : "Parsing your resume — this takes a few seconds…"}
      </span>
    </div>
  );
}
