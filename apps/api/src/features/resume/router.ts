import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { resumeJsonSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeFullSchema = resumeSummarySchema.extend({
  data: resumeJsonSchema.nullable(),
});

const resumeStatusSchema = z.object({
  uploadId: z.string(),
  uploadStatus: z.enum(["queued", "processing", "parsed", "failed", "failed_to_enqueue"]),
  resumeId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
});

function rowToSummary(row: { id: string; userId: string; uploadId: string | null; parseStatus: string | null; createdAt: number; updatedAt: number }) {
  return {
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId ?? null,
    parseStatus: (row.parseStatus as "complete" | "partial" | null) ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function rowToFull(row: { id: string; userId: string; uploadId: string | null; parseStatus: string | null; json: string | null; createdAt: number; updatedAt: number }) {
  let data = null;
  if (row.json) {
    try {
      data = resumeJsonSchema.parse(JSON.parse(row.json));
    } catch {
      data = null;
    }
  }
  return {
    ...rowToSummary(row),
    data,
  };
}

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.list(ctx.user.id);
      return rows.map(rowToSummary);
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeFullSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToFull(row);
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeFullSchema.nullable())
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      return row ? rowToFull(row) : null;
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeStatusSchema)
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      const repo = new ResumeRepository(ctx.db);
      const resume = await repo.findByUploadId(ctx.user.id, input.uploadId);
      return {
        uploadId: upload.id,
        uploadStatus: upload.status as "queued" | "processing" | "parsed" | "failed" | "failed_to_enqueue",
        resumeId: resume?.id ?? null,
        parseStatus: (resume?.parseStatus as "complete" | "partial" | null) ?? null,
      };
    }),

  update: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1), data: resumeJsonSchema }))
    .output(resumeFullSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.update(ctx.user.id, input.resumeId, input.data);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToFull(row);
    }),
});
