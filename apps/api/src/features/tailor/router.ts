import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { tailorCoverLetterProcedure } from "../cover-letter/router";
import { createAiAdapter } from "../../adapters/ai";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { tailorResume } from "../resume/service";
import { resumeJsonSchema } from "../resume/schema";
import { TAILOR_STRATEGIES } from "../resume/strategies";

const tailorResumeInput = z.object({
  resumeId: z.string().min(1),
  jobId: z.string().min(1),
  strategy: z.enum(TAILOR_STRATEGIES).optional().default("ats-keyword"),
});

const tailorResumeOutput = z.object({
  tailoredResumeId: z.string(),
  resume: resumeJsonSchema,
});

export const tailorResumeProcedure = protectedProcedure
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
  });

export const tailorRouter = router({
  coverLetter: tailorCoverLetterProcedure,
  resume: tailorResumeProcedure,
});
