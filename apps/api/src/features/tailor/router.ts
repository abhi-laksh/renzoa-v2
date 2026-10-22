import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { tailorCoverLetterProcedure } from "../cover-letter/router";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { tailorResume } from "../resume/service";
import { TAILOR_STRATEGIES } from "../resume/strategies";
import { resumeJsonSchema } from "../resume/schema";
import { createAiAdapter } from "../../adapters/ai";

const tailorResumeInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: z.enum(TAILOR_STRATEGIES).default("ats-keyword"),
});

const tailorResumeOutput = z.object({
  tailoredJson: resumeJsonSchema,
});

export const tailorRouter = router({
  coverLetter: tailorCoverLetterProcedure,

  resume: protectedProcedure
    .input(tailorResumeInput)
    .output(tailorResumeOutput)
    .mutation(async ({ input, ctx }) => {
      const deps = {
        resumeRepo: new ResumeRepository(ctx.db),
        jobsRepo: new JobsRepository(ctx.db),
        ai: ctx.ai ?? createAiAdapter({ ENV: ctx.env.ENV }),
      };
      return tailorResume(
        { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
        deps,
      );
    }),
});