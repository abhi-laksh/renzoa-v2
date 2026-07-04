import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { resumeJsonSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
});

const listInput = z.object({
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(20),
});

const listOutput = z.object({
  items: z.array(resumeSummarySchema),
  nextCursor: z.string().nullable(),
});

const getInput = z.object({ resumeId: z.string().min(1) });

const getOutput = z.object({
  id: z.string(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  data: resumeJsonSchema.nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const deleteInput = z.object({ resumeId: z.string().min(1) });

function nameFromJson(json: string | null): string | null {
  if (!json) return null;
  try {
    const parsed = JSON.parse(json) as { basics?: { name?: string } };
    return parsed?.basics?.name ?? null;
  } catch {
    return null;
  }
}

export const resumeRouter = router({
  list: protectedProcedure
    .input(listInput)
    .output(listOutput)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const page = await repo.list(ctx.user.id, input.limit, input.cursor);
      return {
        items: page.items.map((row) => ({
          id: row.id,
          name: nameFromJson(row.json),
          parseStatus: row.parseStatus ?? null,
          createdAt: row.createdAt,
        })),
        nextCursor: page.nextCursor,
      };
    }),

  get: protectedProcedure
    .input(getInput)
    .output(getOutput)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      let data = null;
      if (row.json) {
        try {
          data = resumeJsonSchema.parse(JSON.parse(row.json));
        } catch {
          data = null;
        }
      }
      return {
        id: row.id,
        parseStatus: row.parseStatus ?? null,
        data,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  delete: protectedProcedure
    .input(deleteInput)
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const deleted = await repo.delete(ctx.user.id, input.resumeId);
      if (!deleted) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return { ok: true as const };
    }),
});
