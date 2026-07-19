import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { parseStatusSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: parseStatusSchema.nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const uploadStatusEnum = z.enum([
  "queued",
  "processing",
  "parsed",
  "failed",
  "failed_to_enqueue",
]);

const resumeStatusOutput = z.object({
  uploadId: z.string(),
  uploadStatus: uploadStatusEnum,
  resumeId: z.string().nullable(),
  errorMessage: z.string().nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const rows = await ctx.resumeRepo.listByUserId(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        uploadId: r.uploadId ?? null,
        parseStatus: r.parseStatus ?? null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeSummarySchema)
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.getById(ctx.user.id, input.resumeId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "RESUME_NOT_FOUND" });
      }
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeStatusOutput)
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findByIdForUser(input.uploadId, ctx.user.id);
      if (!upload) {
        throw new TRPCError({ code: "NOT_FOUND", message: "UPLOAD_NOT_FOUND" });
      }
      const resume = await ctx.resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      return {
        uploadId: upload.id,
        uploadStatus: upload.status as z.infer<typeof uploadStatusEnum>,
        resumeId: resume?.id ?? null,
        errorMessage: upload.errorMessage ?? null,
      };
    }),
});
