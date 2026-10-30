import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import { rowToResume } from "./service";
import { resumeJsonSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  userId: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.string().nullable(),
  title: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  resume: resumeJsonSchema.nullable(),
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
        parseStatus: r.parseStatus ?? null,
        title: r.title ?? null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToResume(row);
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) return null;
      return rowToResume(row);
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        resume: resumeJsonSchema.partial(),
      }),
    )
    .output(resumeDetailSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.update(ctx.user.id, input.id, input.resume);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToResume(row);
    }),

  status: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .output(z.object({ id: z.string(), parseStatus: z.string().nullable() }))
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return { id: row.id, parseStatus: row.parseStatus ?? null };
    }),
});
