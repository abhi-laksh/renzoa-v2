import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { createAiAdapter } from "../../adapters/ai";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { CoverLetterRepository } from "./repository";
import { tailorCoverLetter, rowToCoverLetter } from "./service";
import {
  tailorCoverLetterInput,
  tailorCoverLetterOutput,
  coverLetterSchema,
  listCoverLettersOutput,
  getCoverLetterInput,
  updateCoverLetterInput,
} from "./schema";

export const tailorCoverLetterProcedure = protectedProcedure
  .input(tailorCoverLetterInput)
  .output(tailorCoverLetterOutput)
  .mutation(async ({ input, ctx }) => {
    const deps = {
      resumeRepo: new ResumeRepository(ctx.db),
      jobsRepo: new JobsRepository(ctx.db),
      coverLetterRepo: new CoverLetterRepository(ctx.db),
      ai: ctx.ai ?? createAiAdapter({ ENV: ctx.env.ENV }),
    };
    return tailorCoverLetter(
      { userId: ctx.user.id, resumeId: input.resumeId, jobId: input.jobId, tone: input.tone },
      deps,
    );
  });

export const coverLetterRouter = router({
  list: protectedProcedure.output(listCoverLettersOutput).query(async ({ ctx }) => {
    const repo = new CoverLetterRepository(ctx.db);
    const rows = await repo.listByUser(ctx.user.id);
    return rows.map(rowToCoverLetter);
  }),

  get: protectedProcedure
    .input(getCoverLetterInput)
    .output(coverLetterSchema)
    .query(async ({ input, ctx }) => {
      const repo = new CoverLetterRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Cover letter not found" });
      return rowToCoverLetter(row);
    }),

  update: protectedProcedure
    .input(updateCoverLetterInput)
    .output(coverLetterSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new CoverLetterRepository(ctx.db);
      const row = await repo.updateBody(ctx.user.id, input.id, input.body);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Cover letter not found" });
      return rowToCoverLetter(row);
    }),
});
