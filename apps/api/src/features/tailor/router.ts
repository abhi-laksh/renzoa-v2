import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { tailorCoverLetterProcedure } from "../cover-letter/router";
import { tailorResume } from "../resume/tailor-service";
import { resumeJsonSchema } from "../resume/schema";
import { TAILOR_STRATEGY_NAMES } from "../resume/strategies";

export const tailorRouter = router({
  coverLetter: tailorCoverLetterProcedure,

  resume: protectedProcedure
    .input(
      z.object({
        resumeId: z.string().min(1),
        jobId: z.string().min(1),
        strategy: z.enum(TAILOR_STRATEGY_NAMES),
      }),
    )
    .output(
      z.object({
        tailoredResumeId: z.string(),
        json: resumeJsonSchema,
      }),
    )
    .mutation(({ input, ctx }) =>
      tailorResume(
        { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
        { db: ctx.db, ai: ctx.ai },
      ),
    ),
});
