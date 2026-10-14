import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { JobsRepository } from "../jobs/repository";
import { tailorResume } from "./service";
import { resumeJsonSchema, resumeRowSchema } from "./schema";
import { TAILOR_STRATEGIES } from "./strategies";

const tailorResumeInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: z.enum(TAILOR_STRATEGIES),
});

const tailorResumeOutput = z.object({
  tailoredResumeId: z.string(),
  data: resumeJsonSchema,
});

const resumeSummarySchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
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
    .output(resumeRowSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      const data = row.json
        ? (JSON.parse(row.json) as unknown)
        : row.content;
      return {
        id: row.id,
        userId: row.userId,
        uploadId: row.uploadId ?? "",
        source: "pdf" as const,
        data: resumeJsonSchema.parse(data),
        parseStatus: (row.parseStatus ?? "complete") as "complete" | "partial",
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  update: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1), data: resumeJsonSchema.partial() }))
    .output(resumeSummarySchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.update(ctx.user.id, input.resumeId, input.data as Parameters<typeof repo.update>[2]);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToSummary(row);
    }),

  tailor: protectedProcedure
    .input(tailorResumeInput)
    .output(tailorResumeOutput)
    .mutation(async ({ input, ctx }) => {
      const resumeRepo = new ResumeRepository(ctx.db);
      const jobsRepo = new JobsRepository(ctx.db);
      return tailorResume(
        { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
        { resumeRepo, jobsRepo, ai: ctx.ai },
      );
    }),
});
