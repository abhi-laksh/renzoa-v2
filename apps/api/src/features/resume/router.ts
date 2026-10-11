import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import type { ResumeRow } from "../../db/schema";
import { UploadRepository } from "../upload/repository";
import { uploadStatusSchema } from "../upload/schema";
import { ResumeRepository } from "./repository";
import { resumeJsonSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  title: z.string().nullable(),
  name: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  data: resumeJsonSchema.nullable(),
});

const uploadStatusOutputSchema = z.object({
  uploadId: z.string(),
  status: uploadStatusSchema,
  errorMessage: z.string().nullable(),
  resumeId: z.string().nullable(),
});

function rowToSummary(row: ResumeRow) {
  let name: string | null = null;
  if (row.json) {
    try {
      const parsed = JSON.parse(row.json as string);
      name = parsed?.basics?.name ?? null;
    } catch {
      // ignore
    }
  }
  return {
    id: row.id,
    uploadId: row.uploadId ?? null,
    parseStatus: row.parseStatus ?? null,
    title: row.title ?? null,
    name,
    createdAt: row.createdAt as number,
    updatedAt: row.updatedAt as number,
  };
}

function rowToDetail(row: ResumeRow) {
  const summary = rowToSummary(row);
  let data: z.infer<typeof resumeJsonSchema> | null = null;
  if (row.json) {
    try {
      data = resumeJsonSchema.parse(JSON.parse(row.json as string));
    } catch {
      // ignore parse errors — data stays null
    }
  }
  return { ...summary, data };
}

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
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
    .output(uploadStatusOutputSchema)
    .query(async ({ input, ctx }) => {
      const uploadRepo = new UploadRepository(ctx.db);
      const upload = await uploadRepo.findById(input.uploadId);
      if (!upload) throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      if (upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your upload" });
      }
      const resumeRepo = new ResumeRepository(ctx.db);
      const resume = await resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      return {
        uploadId: upload.id,
        status: uploadStatusSchema.parse(upload.status),
        errorMessage: upload.errorMessage ?? null,
        resumeId: resume?.id ?? null,
      };
    }),

  update: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1), data: resumeJsonSchema }))
    .output(resumeDetailSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.updateJson(ctx.user.id, input.resumeId, input.data);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToDetail(row);
    }),
});
