import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { eq, and, desc } from "drizzle-orm";
import { router, protectedProcedure } from "../../trpc/trpc";
import { resumes, uploads } from "../../db/schema";
import { resumeJsonSchema } from "./schema";
import { uploadStatusSchema } from "../upload/schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  title: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  data: resumeJsonSchema.nullable(),
});

const uploadStatusOutputSchema = z.object({
  uploadId: z.string(),
  status: uploadStatusSchema,
  resumeId: z.string().nullable(),
  error: z.string().nullable(),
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
        title: r.title ?? null,
        parseStatus: r.parseStatus ?? null,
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

      let data: z.infer<typeof resumeJsonSchema> | null = null;
      if (row.json) {
        try {
          data = resumeJsonSchema.parse(JSON.parse(row.json));
        } catch {
          data = null;
        }
      }

      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        title: row.title ?? data?.basics?.name ?? null,
        parseStatus: row.parseStatus ?? null,
        data,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(uploadStatusOutputSchema)
    .query(async ({ input, ctx }) => {
      const uploadRows = await ctx.db
        .select()
        .from(uploads)
        .where(and(eq(uploads.id, input.uploadId), eq(uploads.userId, ctx.user.id)))
        .limit(1);

      const upload = uploadRows[0];
      if (!upload) throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });

      let resumeId: string | null = null;
      if (upload.status === "parsed") {
        const resumeRows = await ctx.db
          .select({ id: resumes.id })
          .from(resumes)
          .where(and(eq(resumes.uploadId, input.uploadId), eq(resumes.userId, ctx.user.id)))
          .limit(1);
        resumeId = resumeRows[0]?.id ?? null;
      }

      return {
        uploadId: input.uploadId,
        status: upload.status as z.infer<typeof uploadStatusSchema>,
        resumeId,
        error: upload.errorMessage ?? null,
      };
    }),

  delete: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      const rows = await ctx.db
        .select({ id: resumes.id })
        .from(resumes)
        .where(and(eq(resumes.id, input.resumeId), eq(resumes.userId, ctx.user.id)))
        .limit(1);

      if (!rows[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });

      await ctx.db
        .delete(resumes)
        .where(and(eq(resumes.id, input.resumeId), eq(resumes.userId, ctx.user.id)));

      return { ok: true };
    }),
});
