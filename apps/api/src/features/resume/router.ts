import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.string().nullable(),
  name: z.string().nullable(),
  headline: z.string().nullable(),
  updatedAt: z.number(),
  createdAt: z.number(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map((r) => {
        let name: string | null = null;
        let headline: string | null = null;
        if (r.json) {
          try {
            const parsed = JSON.parse(r.json as string) as { basics?: { name?: string; headline?: string } };
            name = parsed.basics?.name ?? null;
            headline = parsed.basics?.headline ?? null;
          } catch {
            // ignore
          }
        }
        return {
          id: r.id,
          uploadId: r.uploadId ?? null,
          parseStatus: r.parseStatus ?? null,
          name,
          headline,
          updatedAt: r.updatedAt as number,
          createdAt: r.createdAt as number,
        };
      });
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      }
      return row;
    }),
});
