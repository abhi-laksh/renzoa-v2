import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { createAiAdapter } from "../../adapters/ai";
import { ResumeRepository } from "./repository";
import { JobsRepository } from "../jobs/repository";
import { TAILOR_STRATEGIES } from "./strategies";
import { resumeJsonSchema } from "./schema";
import { tailorResume } from "./service";

export const tailorResumeProcedure = protectedProcedure
  .input(
    z.object({
      resumeId: z.string().min(1),
      jobId: z.string().min(1),
      strategy: z.enum(TAILOR_STRATEGIES).default("ats-keyword"),
    }),
  )
  .output(
    z.object({
      tailoredResumeId: z.string(),
      resume: resumeJsonSchema,
    }),
  )
  .mutation(async ({ input, ctx }) => {
    const resumeRepo = new ResumeRepository(ctx.db);
    const jobsRepo = new JobsRepository(ctx.db);
    const ai = ctx.ai ?? createAiAdapter({ ENV: ctx.env.ENV });
    return tailorResume(
      { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
      { resumeRepo, jobsRepo, ai },
    );
  });

export const resumeRouter = router({
  // placeholder for future resume CRUD procedures
});
