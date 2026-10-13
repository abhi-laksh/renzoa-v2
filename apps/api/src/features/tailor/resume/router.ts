import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../../trpc/trpc";
import { createAiAdapter } from "../../../adapters/ai";
import { ResumeRepository } from "../../resume/repository";
import { JobsRepository } from "../../jobs/repository";
import { TailoredResumeRepository } from "./repository";
import { tailorResume, rowToTailoredResume } from "./service";
import {
  tailorResumeInput,
  tailorResumeOutput,
  tailoredResumeSchema,
  listTailoredResumesOutput,
  getTailoredResumeInput,
  type TailorStrategy,
} from "./schema";

export const tailorResumeProcedure = protectedProcedure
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
      { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, strategy: input.strategy },
      deps,
    );
  });

export const tailoredResumeRouter = router({
  list: protectedProcedure
    .output(listTailoredResumesOutput)
    .query(async ({ ctx }) => {
      const repo = new TailoredResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        resumeId: r.resumeId,
        jobId: r.jobId,
        strategy: r.strategy as TailorStrategy,
        createdAt: r.createdAt,
      }));
    }),

  get: protectedProcedure
    .input(getTailoredResumeInput)
    .output(tailoredResumeSchema)
    .query(async ({ input, ctx }) => {
      const repo = new TailoredResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Tailored resume not found" });
      return rowToTailoredResume(row);
    }),
});
