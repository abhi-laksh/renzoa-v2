import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { resumes } from "../../db/schema";

const resumeSummary = z.object({
  id: z.string(),
  name: z.string().nullable(),
  parseStatus: z.string().nullable(),
  createdAt: z.number(),
});

export const resumeRouter = router({
  list: protectedProcedure.output(z.array(resumeSummary)).query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        id: resumes.id,
        json: resumes.json,
        parseStatus: resumes.parseStatus,
        createdAt: resumes.createdAt,
      })
      .from(resumes)
      .where(eq(resumes.userId, ctx.user.id))
      .orderBy(desc(resumes.createdAt));

    return rows.map((r) => {
      let name: string | null = null;
      if (r.json) {
        try {
          const parsed = JSON.parse(r.json as string);
          name = parsed?.basics?.name ?? null;
        } catch {
          // ignore
        }
      }
      return { id: r.id, name, parseStatus: r.parseStatus ?? null, createdAt: r.createdAt };
    });
  }),

  get: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(
      z.object({
        id: z.string(),
        name: z.string().nullable(),
        parseStatus: z.string().nullable(),
        createdAt: z.number(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const [row] = await ctx.db
        .select()
        .from(resumes)
        .where(eq(resumes.id, input.id))
        .limit(1);

      if (!row || row.userId !== ctx.user.id) {
        throw new Error("NOT_FOUND");
      }

      let name: string | null = null;
      if (row.json) {
        try {
          const parsed = JSON.parse(row.json as string);
          name = parsed?.basics?.name ?? null;
        } catch {
          // ignore
        }
      }
      return { id: row.id, name, parseStatus: row.parseStatus ?? null, createdAt: row.createdAt };
    }),
});
