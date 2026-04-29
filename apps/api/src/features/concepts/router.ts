import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "../resume/repository";
import { JobsRepository } from "../jobs/repository";
import { ConceptsRepository } from "./repository";
import { extractConceptTopics } from "./service";
import {
  extractTopicsInput,
  extractTopicsOutput,
  listTopicsInput,
  topicSetSummary,
  topicStrategy,
} from "./schema";

export const conceptsRouter = router({
  extract: protectedProcedure
    .input(extractTopicsInput)
    .output(extractTopicsOutput)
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
      return extractConceptTopics(input, {
        ai,
        resumeRepo: new ResumeRepository(ctx.db),
        jobsRepo: new JobsRepository(ctx.db),
        conceptsRepo: new ConceptsRepository(ctx.db),
        userId: ctx.user.id,
      });
    }),

  list: protectedProcedure
    .input(listTopicsInput)
    .output(z.array(topicSetSummary))
    .query(async ({ input, ctx }) => {
      const repo = new ConceptsRepository(ctx.db);
      const rows = await repo.listForUser(ctx.user.id, input);
      return rows.map((r) => ({
        id: r.id,
        resumeId: r.resumeId,
        jobId: r.jobId,
        strategy: topicStrategy.parse(r.strategy),
        topicCount: Array.isArray(r.topics) ? (r.topics as unknown[]).length : 0,
        createdAt: r.createdAt,
      }));
    }),
});
