import { router, protectedProcedure } from "../../trpc/trpc";
import { createAiAdapter } from "../../adapters/ai";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { tailorCoverLetterProcedure } from "../cover-letter/router";
import { tailorResume } from "./service";
import { tailorResumeInput, tailorResumeOutput } from "./schema";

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
      {
        userId: ctx.user.id,
        resumeId: input.resumeId,
        jobId: input.jobId,
        strategy: input.strategy,
      },
      deps,
    );
  });

export const tailorRouter = router({
  coverLetter: tailorCoverLetterProcedure,
  resume: tailorResumeProcedure,
});
