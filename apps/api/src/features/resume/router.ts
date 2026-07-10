import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { UploadRepository } from "../upload/repository";
import { resumeJsonSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  title: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  json: resumeJsonSchema.nullable(),
});

const uploadStatusSchema = z.object({
  uploadId: z.string(),
  status: z.enum(["queued", "processing", "parsed", "failed", "failed_to_enqueue"]),
  resumeId: z.string().nullable(),
  errorMessage: z.string().nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        uploadId: r.uploadId ?? null,
        title: r.title ?? null,
        parseStatus: r.parseStatus ?? null,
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
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        title: row.title ?? null,
        parseStatus: row.parseStatus ?? null,
        json: row.json ? (resumeJsonSchema.parse(JSON.parse(row.json))) : null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) return null;
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        title: row.title ?? null,
        parseStatus: row.parseStatus ?? null,
        json: row.json ? (resumeJsonSchema.parse(JSON.parse(row.json))) : null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(uploadStatusSchema)
    .query(async ({ input, ctx }) => {
      const uploadRepo = new UploadRepository(ctx.db);
      const upload = await uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      let resumeId: string | null = null;
      if (upload.status === "parsed") {
        const resumeRepo = new ResumeRepository(ctx.db);
        const resume = await resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
        resumeId = resume?.id ?? null;
      }
      return {
        uploadId: upload.id,
        status: upload.status as z.infer<typeof uploadStatusSchema>["status"],
        resumeId,
        errorMessage: upload.errorMessage ?? null,
      };
    }),

  delete: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      await repo.deleteById(ctx.user.id, input.resumeId);
      return { ok: true as const };
    }),
});
