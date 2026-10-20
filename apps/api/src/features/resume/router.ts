import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { resumeJsonSchema } from "./schema";

const resumeOutputSchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  title: z.string().nullable(),
  data: resumeJsonSchema.nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

function rowToOutput(row: {
  id: string;
  userId: string;
  uploadId: string | null;
  parseStatus: "complete" | "partial" | null;
  title: string | null;
  json: string | null;
  content: unknown;
  createdAt: number;
  updatedAt: number;
}) {
  let data = null;
  if (row.json) {
    try {
      const parsed = resumeJsonSchema.safeParse(JSON.parse(row.json));
      data = parsed.success ? parsed.data : null;
    } catch {
      data = null;
    }
  }
  return {
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus,
    title: row.title,
    data,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeOutputSchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map(rowToOutput);
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(resumeOutputSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToOutput(row);
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeOutputSchema.nullable())
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      return row ? rowToOutput(row) : null;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        title: z.string().max(200).optional(),
        data: resumeJsonSchema.optional(),
      }),
    )
    .output(resumeOutputSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const existing = await repo.getById(ctx.user.id, input.id);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      const row = await repo.update(ctx.user.id, input.id, {
        title: input.title,
        data: input.data,
      });
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToOutput(row);
    }),
});
