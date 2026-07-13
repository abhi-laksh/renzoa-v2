import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";

const resumeSummarySchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  title: z.string().nullable(),
  parseStatus: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        userId: r.userId,
        uploadId: r.uploadId ?? null,
        title: r.title ?? null,
        parseStatus: r.parseStatus ?? null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeSummarySchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return {
        id: row.id,
        userId: row.userId,
        uploadId: row.uploadId ?? null,
        title: row.title ?? null,
        parseStatus: row.parseStatus ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),
});
