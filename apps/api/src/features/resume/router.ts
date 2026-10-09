import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { UploadRepository } from "../upload/repository";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  title: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  json: z.string().nullable(),
});

const uploadStatusSchema = z.object({
  uploadId: z.string(),
  status: z.enum(["queued", "processing", "parsed", "failed", "failed_to_enqueue"]),
  errorMessage: z.string().nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.list(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        uploadId: r.uploadId ?? null,
        parseStatus: r.parseStatus ?? null,
        title: r.title ?? null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      }
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus ?? null,
        title: row.title ?? null,
        json: row.json ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  uploadStatus: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(uploadStatusSchema)
    .query(async ({ input, ctx }) => {
      const repo = new UploadRepository(ctx.db);
      const row = await repo.findById(input.uploadId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      return {
        uploadId: row.id,
        status: row.status as z.infer<typeof uploadStatusSchema>["status"],
        errorMessage: row.errorMessage ?? null,
      };
    }),
});
