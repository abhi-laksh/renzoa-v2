import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { parseStatusSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: parseStatusSchema.nullable(),
  name: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  json: z.string().nullable(),
});

const uploadStatusSchema = z.object({
  uploadId: z.string(),
  status: z.enum(["queued", "processing", "parsed", "failed", "failed_to_enqueue"]),
  errorMessage: z.string().nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const rows = await ctx.resumeRepo.listByUser(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        uploadId: r.uploadId ?? null,
        parseStatus: r.parseStatus ?? null,
        name: r.title ?? null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.getById(ctx.user.id, input.resumeId);
      if (!row) throw new TRPCError({ code: "NOT_FOUND" });
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus ?? null,
        name: row.title ?? null,
        json: row.json ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) return null;
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus ?? null,
        name: row.title ?? null,
        json: row.json ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(uploadStatusSchema)
    .query(async ({ input, ctx }) => {
      const row = await ctx.uploadRepo.findById(input.uploadId);
      if (!row || row.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return {
        uploadId: row.id,
        status: row.status as z.infer<typeof uploadStatusSchema>["status"],
        errorMessage: row.errorMessage ?? null,
      };
    }),
});
