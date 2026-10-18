import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { listResumes, getResume, deleteResume } from "./service";
import { resumeJsonSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  name: z.string().nullable(),
  uploadStatus: z.string().nullable(),
  fileName: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  json: resumeJsonSchema.nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(50).default(20),
        cursor: z.number().optional(),
      }),
    )
    .output(
      z.object({
        items: z.array(resumeSummarySchema),
        nextCursor: z.number().nullable(),
      }),
    )
    .query(({ input, ctx }) =>
      listResumes(ctx.db, ctx.user.id, input.limit, input.cursor),
    ),

  get: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(({ input, ctx }) => getResume(ctx.db, ctx.user.id, input.id)),

  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      await deleteResume(ctx.db, ctx.user.id, input.id);
      return { ok: true as const };
    }),
});
