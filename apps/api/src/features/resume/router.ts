import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { JobsRepository } from "../jobs/repository";
import { UploadRepository } from "../upload/repository";
import { tailorResume, parseTailoredRow } from "./service";
import { resumeJsonSchema } from "./schema";
import { uploadStatusSchema } from "../upload/schema";
import { TAILOR_STRATEGIES } from "./strategies";

function parseJsonField(json: string | null | undefined) {
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function rowToResumeRow(row: { id: string; userId: string; uploadId: string | null; json: string | null; parseStatus: string | null; createdAt: number; updatedAt: number }) {
  return {
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus as "complete" | "partial" | null,
    data: parseJsonField(row.json),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

const resumeSummarySchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  basics: z.object({ name: z.string() }).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  data: resumeJsonSchema.nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const tailoredResumeSchema = z.object({
  tailoredResumeId: z.string(),
  strategy: z.enum(TAILOR_STRATEGIES),
  data: resumeJsonSchema,
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.list(ctx.user.id);
      return rows.map((row) => {
        const parsed = parseJsonField(row.json);
        return {
          id: row.id,
          userId: row.userId,
          uploadId: row.uploadId,
          parseStatus: row.parseStatus as "complete" | "partial" | null,
          basics: parsed?.basics ? { name: parsed.basics.name } : null,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
        };
      });
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToResumeRow(row);
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) return null;
      return rowToResumeRow(row);
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(z.object({
      uploadId: z.string(),
      status: uploadStatusSchema,
      resumeId: z.string().nullable(),
      errorMessage: z.string().nullable(),
    }))
    .query(async ({ input, ctx }) => {
      const uploadRepo = new UploadRepository(ctx.db);
      const upload = await uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }

      let resumeId: string | null = null;
      if (upload.status === "parsed") {
        const resumeRepo = new ResumeRepository(ctx.db);
        const resume = await resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
        resumeId = resume?.id ?? null;
      }

      return {
        uploadId: upload.id,
        status: upload.status as "queued" | "processing" | "parsed" | "failed" | "failed_to_enqueue",
        resumeId,
        errorMessage: upload.errorMessage,
      };
    }),

  update: protectedProcedure
    .input(z.object({
      resumeId: z.string().min(1),
      data: resumeJsonSchema,
    }))
    .output(resumeDetailSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.updateJson(ctx.user.id, input.resumeId, input.data);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToResumeRow(row);
    }),

  listTailored: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(z.array(z.object({
      id: z.string(),
      sourceResumeId: z.string(),
      jobId: z.string(),
      strategy: z.string(),
      parseStatus: z.enum(["complete", "partial"]),
      createdAt: z.number(),
    })))
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listTailoredByResume(ctx.user.id, input.resumeId);
      return rows.map((r) => ({
        id: r.id,
        sourceResumeId: r.sourceResumeId,
        jobId: r.jobId,
        strategy: r.strategy,
        parseStatus: r.parseStatus as "complete" | "partial",
        createdAt: r.createdAt,
      }));
    }),

  getTailored: protectedProcedure
    .input(z.object({ tailoredResumeId: z.string().min(1) }))
    .output(tailoredResumeSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getTailoredById(ctx.user.id, input.tailoredResumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Tailored resume not found" });
      const data = parseTailoredRow(row);
      return {
        tailoredResumeId: row.id,
        strategy: row.strategy as typeof TAILOR_STRATEGIES[number],
        data,
      };
    }),
});

export const tailorResumeProcedure = protectedProcedure
  .input(z.object({
    resumeId: z.string().min(1),
    jobId: z.string().min(1),
    strategy: z.enum(TAILOR_STRATEGIES).default("ats-keyword"),
  }))
  .output(z.object({
    tailoredResumeId: z.string(),
    strategy: z.enum(TAILOR_STRATEGIES),
    data: resumeJsonSchema,
  }))
  .mutation(async ({ input, ctx }) => {
    const result = await tailorResume(
      { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
      {
        resumeRepo: new ResumeRepository(ctx.db),
        jobsRepo: new JobsRepository(ctx.db),
        ai: ctx.ai,
      },
    );
    return { tailoredResumeId: result.tailoredResumeId, strategy: input.strategy, data: result.data };
  });
