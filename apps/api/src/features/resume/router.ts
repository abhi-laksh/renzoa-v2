import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { desc, eq, and } from "drizzle-orm";
import { resumes, uploads } from "../../db/schema";
import { resumeJsonSchema, parseStatusSchema } from "./schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: parseStatusSchema.nullable(),
  name: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  data: resumeJsonSchema.nullable(),
});

const uploadStatusSchema = z.enum([
  "queued",
  "processing",
  "parsed",
  "failed",
  "failed_to_enqueue",
]);

const resumeStatusSchema = z.object({
  uploadId: z.string(),
  status: uploadStatusSchema,
  resumeId: z.string().nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const rows = await ctx.db
        .select()
        .from(resumes)
        .where(eq(resumes.userId, ctx.user.id))
        .orderBy(desc(resumes.createdAt));

      return rows.map((r) => ({
        id: r.id,
        uploadId: r.uploadId ?? null,
        parseStatus: r.parseStatus as "complete" | "partial" | null,
        name: r.title ?? (r.json ? (() => {
          try {
            const parsed = JSON.parse(r.json as string);
            return parsed?.basics?.name ?? null;
          } catch {
            return null;
          }
        })() : null),
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const rows = await ctx.db
        .select()
        .from(resumes)
        .where(and(eq(resumes.id, input.resumeId), eq(resumes.userId, ctx.user.id)))
        .limit(1);

      const row = rows[0];
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });

      let data = null;
      if (row.json) {
        try {
          data = resumeJsonSchema.parse(JSON.parse(row.json as string));
        } catch {
          data = null;
        }
      }

      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus as "complete" | "partial" | null,
        name: row.title ?? data?.basics?.name ?? null,
        data,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const rows = await ctx.db
        .select()
        .from(resumes)
        .where(
          and(
            eq(resumes.uploadId, input.uploadId),
            eq(resumes.userId, ctx.user.id),
          ),
        )
        .limit(1);

      const row = rows[0];
      if (!row) return null;

      let data = null;
      if (row.json) {
        try {
          data = resumeJsonSchema.parse(JSON.parse(row.json as string));
        } catch {
          data = null;
        }
      }

      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus as "complete" | "partial" | null,
        name: row.title ?? data?.basics?.name ?? null,
        data,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  delete: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      const result = await ctx.db
        .delete(resumes)
        .where(and(eq(resumes.id, input.resumeId), eq(resumes.userId, ctx.user.id)))
        .returning({ id: resumes.id });

      if (!result.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      }

      return { ok: true };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeStatusSchema)
    .query(async ({ input, ctx }) => {
      const uploadRows = await ctx.db
        .select()
        .from(uploads)
        .where(
          and(eq(uploads.id, input.uploadId), eq(uploads.userId, ctx.user.id)),
        )
        .limit(1);

      const upload = uploadRows[0];
      if (!upload) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }

      const resumeRows = await ctx.db
        .select({ id: resumes.id })
        .from(resumes)
        .where(
          and(
            eq(resumes.uploadId, input.uploadId),
            eq(resumes.userId, ctx.user.id),
          ),
        )
        .limit(1);

      return {
        uploadId: input.uploadId,
        status: upload.status as z.infer<typeof uploadStatusSchema>,
        resumeId: resumeRows[0]?.id ?? null,
      };
    }),
});
