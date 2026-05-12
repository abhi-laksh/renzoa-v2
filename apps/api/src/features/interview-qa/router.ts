import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { InterviewQaRepository } from "./repository";
import { generateQaSet } from "./service";
import {
  generateQaInput,
  generateQaOutput,
  listQaInput,
  qaSetDetail,
  qaSetSummary,
  qaItem,
  qaStrategy,
} from "./schema";
import { z } from "zod";

export const interviewQaRouter = router({
  generate: protectedProcedure
    .input(generateQaInput)
    .output(generateQaOutput)
    .mutation(async ({ input, ctx }) => {
      let ai;
      try {
        ai = ctx.aiFactory();
      } catch (err) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: err instanceof Error ? err.message : "AI not configured",
        });
      }
      return generateQaSet(input, {
        ai,
        resumeRepo: new ResumeRepository(ctx.db),
        jobsRepo: new JobsRepository(ctx.db),
        qaRepo: new InterviewQaRepository(ctx.db),
        userId: ctx.user.id,
      });
    }),

  list: protectedProcedure
    .input(listQaInput)
    .output(z.array(qaSetSummary))
    .query(async ({ input, ctx }) => {
      const repo = new InterviewQaRepository(ctx.db);
      const rows = await repo.listForUser(ctx.user.id, input);
      return rows.map((r) => ({
        id: r.id,
        resumeId: r.resumeId,
        jobId: r.jobId,
        strategy: qaStrategy.parse(r.strategy),
        itemCount: Array.isArray(r.items) ? (r.items as unknown[]).length : 0,
        createdAt: r.createdAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(qaSetDetail)
    .query(async ({ input, ctx }) => {
      const repo = new InterviewQaRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Q&A set not found" });
      const items = z.array(qaItem).parse(row.items);
      return {
        id: row.id,
        resumeId: row.resumeId,
        jobId: row.jobId,
        strategy: qaStrategy.parse(row.strategy),
        itemCount: items.length,
        items,
        createdAt: row.createdAt,
      };
    }),
});
