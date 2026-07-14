import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { UploadRepository } from "../upload/repository";
import { resumeJsonSchema } from "./schema";
import { uploadStatusSchema } from "../upload/schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  title: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  data: resumeJsonSchema.nullable(),
});

const resumeStatusOutputSchema = z.object({
  uploadStatus: uploadStatusSchema,
  resumeId: z.string().nullable(),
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
    .input(z.object({ id: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        title: row.title ?? null,
        parseStatus: row.parseStatus ?? null,
        data: row.json ? (resumeJsonSchema.parse(JSON.parse(row.json)) as z.infer<typeof resumeJsonSchema>) : null,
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
        data: row.json ? (resumeJsonSchema.parse(JSON.parse(row.json)) as z.infer<typeof resumeJsonSchema>) : null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const deleted = await repo.deleteById(ctx.user.id, input.id);
      if (!deleted) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return { ok: true as const };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeStatusOutputSchema)
    .query(async ({ input, ctx }) => {
      const uploadRepo = new UploadRepository(ctx.db);
      const upload = await uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      const resumeRepo = new ResumeRepository(ctx.db);
      const resume = await resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      return {
        uploadStatus: upload.status as z.infer<typeof uploadStatusSchema>,
        resumeId: resume?.id ?? null,
      };
    }),
});
