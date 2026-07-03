import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { tailorCoverLetterProcedure } from "../cover-letter/router";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { TailoredResumeRepository } from "./repository";
import { tailorResume } from "./service";
import { TAILOR_STRATEGIES } from "./strategies";
import { resumeJsonSchema } from "../resume/schema";

const tailorResumeInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: z.enum(TAILOR_STRATEGIES),
});

const tailoredResumeSchema = z.object({
  id: z.string(),
  sourceResumeId: z.string(),
  jobId: z.string(),
  strategy: z.string(),
  json: resumeJsonSchema,
  createdAt: z.number(),
});

const tailorResumeOutput = z.object({
  tailoredResumeId: z.string(),
  json: resumeJsonSchema,
});

export const tailorRouter = router({
  coverLetter: tailorCoverLetterProcedure,

  resume: protectedProcedure
    .input(tailorResumeInput)
    .output(tailorResumeOutput)
    .mutation(async ({ input, ctx }) => {
      const resumeRepo = new ResumeRepository(ctx.db);
      const jobsRepo = new JobsRepository(ctx.db);
      const tailoredRepo = new TailoredResumeRepository(ctx.db);
      return tailorResume(
        { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
        { resumeRepo, jobsRepo, tailoredRepo, ai: ctx.ai },
      );
    }),

  getTailored: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(tailoredResumeSchema)
    .query(async ({ input, ctx }) => {
      const repo = new TailoredResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Tailored resume not found" });
      }
      const json = resumeJsonSchema.parse(JSON.parse(row.json));
      return {
        id: row.id,
        sourceResumeId: row.sourceResumeId,
        jobId: row.jobId,
        strategy: row.strategy,
        json,
        createdAt: row.createdAt,
      };
    }),
});
