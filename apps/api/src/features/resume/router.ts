import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { TailoredResumeRepository } from "./tailor-repository";
import { JobsRepository } from "../jobs/repository";
import { tailorResume } from "./tailor-service";
import { resumeJsonSchema } from "./schema";
import {
  tailorResumeInput,
  tailorResumeOutput,
  tailoredResumeSchema,
  listTailoredResumesOutput,
  getTailoredResumeInput,
  TAILOR_STRATEGIES,
} from "./tailor-schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  data: resumeJsonSchema,
});

function rowToSummary(row: { id: string; userId: string; uploadId: string | null; parseStatus: string | null; createdAt: number; updatedAt: number }) {
  return {
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus as "complete" | "partial" | null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function parseResumeJson(row: { json?: string | null; content?: unknown }): ReturnType<typeof resumeJsonSchema.parse> | null {
  try {
    if (row.json) return resumeJsonSchema.parse(JSON.parse(row.json as string));
    if (row.content) return resumeJsonSchema.parse(row.content);
  } catch {
    return null;
  }
  return null;
}

function rowToTailored(row: { id: string; userId: string; sourceResumeId: string; jobId: string; strategy: string; json: string; createdAt: number; updatedAt: number }) {
  return {
    id: row.id,
    userId: row.userId,
    sourceResumeId: row.sourceResumeId,
    jobId: row.jobId,
    strategy: row.strategy as (typeof TAILOR_STRATEGIES)[number],
    resume: resumeJsonSchema.parse(JSON.parse(row.json)),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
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
    .input(z.object({ id: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      const data = parseResumeJson(row);
      if (!data) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume data invalid" });
      return { ...rowToSummary(row), data };
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      const data = parseResumeJson(row);
      if (!data) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Resume data invalid" });
      return { ...rowToSummary(row), data };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(z.object({ status: z.enum(["pending", "parsing", "parsed", "failed"]) }))
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) return { status: "pending" as const };
      if (row.parseStatus === "complete" || row.parseStatus === "partial") return { status: "parsed" as const };
      return { status: "parsing" as const };
    }),

  listTailored: protectedProcedure
    .output(listTailoredResumesOutput)
    .query(async ({ ctx }) => {
      const repo = new TailoredResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map(rowToTailored);
    }),

  getTailored: protectedProcedure
    .input(getTailoredResumeInput)
    .output(tailoredResumeSchema)
    .query(async ({ input, ctx }) => {
      const repo = new TailoredResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Tailored resume not found" });
      return rowToTailored(row);
    }),
});

export const tailorResumeProcedure = protectedProcedure
  .input(tailorResumeInput)
  .output(tailorResumeOutput)
  .mutation(async ({ input, ctx }) => {
    let ai;
    try {
      ai = ctx.aiFactory();
    } catch (err) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: err instanceof Error ? err.message : "AI not configured",
      });
    }
    return tailorResume(
      { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
      {
        resumeRepo: new ResumeRepository(ctx.db),
        tailoredResumeRepo: new TailoredResumeRepository(ctx.db),
        jobsRepo: new JobsRepository(ctx.db),
        ai,
      },
    );
  });
