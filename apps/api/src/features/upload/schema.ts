import { z } from "zod";

export const UPLOAD_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const uploadStatusSchema = z.enum([
  "queued",
  "processing",
  "parsed",
  "failed",
  "failed_to_enqueue",
]);
export type UploadStatus = z.infer<typeof uploadStatusSchema>;

export const uploadResumeInput = z.object({
  fileName: z.string().min(1).max(512).default("resume.pdf"),
  contentType: z.string().max(255).default("application/pdf"),
  // base64-encoded file content (tRPC has no native binary)
  fileBase64: z.string().min(1),
});

export const uploadSummarySchema = z.object({
  uploadId: z.string(),
});

export type UploadResumeInput = z.infer<typeof uploadResumeInput>;
export type UploadSummary = z.infer<typeof uploadSummarySchema>;

export const uploadStatusQueryInput = z.object({ uploadId: z.string().min(1) });
export const uploadStatusQueryOutput = z.object({
  uploadId: z.string(),
  status: uploadStatusSchema,
  resumeId: z.string().nullable(),
});
export type UploadStatusQueryOutput = z.infer<typeof uploadStatusQueryOutput>;
