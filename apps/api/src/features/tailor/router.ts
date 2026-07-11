import { router, protectedProcedure } from "../../trpc/trpc";
import { tailorCoverLetterProcedure } from "../cover-letter/router";
import { createAiAdapter } from "../../adapters/ai";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { TailoredResumeRepository } from "./repository";
import { tailorResume } from "./service";
import { tailorResumeInput, tailorResumeOutput } from "./schema";

export const tailorRouter = router({
  coverLetter: tailorCoverLetterProcedure,

  resume: protectedProcedure
    .input(tailorResumeInput)
    .output(tailorResumeOutput)
    .mutation(async ({ input, ctx }) => {
      const deps = {
        resumeRepo: new ResumeRepository(ctx.db),
        jobsRepo: new JobsRepository(ctx.db),
        tailoredRepo: new TailoredResumeRepository(ctx.db),
        ai: ctx.ai ?? createAiAdapter({ ENV: ctx.env.ENV }),
      };
      return tailorResume(
        {
          userId: ctx.user.id,
          resumeId: input.resumeId,
          jobId: input.jobId,
          strategy: input.strategy,
        },
        deps,
      );
    }),
});
