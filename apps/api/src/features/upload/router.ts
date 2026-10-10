import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import {
  UPLOAD_MAX_FILE_SIZE_BYTES,
  uploadResumeInput,
  uploadSummarySchema,
  uploadStatusQueryInput,
  uploadStatusQueryOutput,
  type UploadStatus,
} from "./schema";
import { uploadResumePdf } from "./service";
import { ResumeRepository } from "../resume/repository";

function decodeBase64(b64: string): ArrayBuffer {
  // atob is available in Workers runtime
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export const uploadRouter = router({
  resume: protectedProcedure
    .input(uploadResumeInput)
    .output(uploadSummarySchema)
    .mutation(async ({ input, ctx }) => {
      let buffer: ArrayBuffer;
      try {
        buffer = decodeBase64(input.fileBase64);
      } catch {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "INVALID_BASE64",
        });
      }

      if (buffer.byteLength > UPLOAD_MAX_FILE_SIZE_BYTES) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "FILE_TOO_LARGE",
        });
      }

      return uploadResumePdf(
        {
          userId: ctx.user.id,
          fileBuffer: buffer,
          fileName: input.fileName,
          contentType: input.contentType,
        },
        {
          repository: ctx.uploadRepo,
          bucket: ctx.env.FILES,
          queue: ctx.env.TASK_QUEUE,
        },
      );
    }),

  status: protectedProcedure
    .input(uploadStatusQueryInput)
    .output(uploadStatusQueryOutput)
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      const resumeRepo = new ResumeRepository(ctx.db);
      const resume = await resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      return {
        uploadId: upload.id,
        status: upload.status as UploadStatus,
        resumeId: resume?.id ?? null,
      };
    }),
});
