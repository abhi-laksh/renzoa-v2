import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export const resumesRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        uploadId: r.uploadId ?? null,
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
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),
});
