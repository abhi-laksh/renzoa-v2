import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { UploadRepository } from "../upload/repository";
import { resumes } from "../../db/schema";
import { resumeJsonSchema } from "./schema";
import { uploadStatusSchema } from "../upload/schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  title: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  json: resumeJsonSchema.nullable(),
});

const resumeStatusSchema = z.object({
  uploadId: z.string(),
  status: uploadStatusSchema,
  resumeId: z.string().nullable(),
});

function rowToSummary(row: {
  id: string;
  uploadId: string | null;
  parseStatus: string | null;
  title: string | null;
  createdAt: number;
  updatedAt: number;
}) {
  return {
    id: row.id,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus as "complete" | "partial" | null,
    title: row.title,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function rowToDetail(row: {
  id: string;
  uploadId: string | null;
  parseStatus: string | null;
  title: string | null;
  json: string | null;
  createdAt: number;
  updatedAt: number;
}) {
  const parsed = row.json ? resumeJsonSchema.safeParse(JSON.parse(row.json)) : null;
  return {
    ...rowToSummary(row),
    json: parsed?.success ? parsed.data : null,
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
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToDetail(row);
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) return null;
      return rowToDetail(row);
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeStatusSchema)
    .query(async ({ input, ctx }) => {
      const uploadRepo = new UploadRepository(ctx.db);
      const upload = await uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      const resumeRepo = new ResumeRepository(ctx.db);
      const resume = await resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      return {
        uploadId: input.uploadId,
        status: upload.status as z.infer<typeof uploadStatusSchema>,
        resumeId: resume?.id ?? null,
      };
    }),

  update: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1), json: resumeJsonSchema }))
    .output(resumeDetailSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.updateJson(ctx.user.id, input.resumeId, input.json);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToDetail(row);
    }),

  delete: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      await ctx.db
        .delete(resumes)
        .where(and(eq(resumes.id, input.resumeId), eq(resumes.userId, ctx.user.id)));
      return { ok: true as const };
    }),
});
