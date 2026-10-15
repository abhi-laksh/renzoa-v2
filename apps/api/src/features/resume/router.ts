import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { resumeJsonSchema } from "./schema";
import { uploadStatusSchema } from "../upload/schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  title: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  data: resumeJsonSchema.nullable(),
});

const resumeStatusSchema = z.object({
  uploadId: z.string(),
  uploadStatus: uploadStatusSchema,
  errorMessage: z.string().nullable(),
  resumeId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
});

function parseResumeJson(json: string | null): z.infer<typeof resumeJsonSchema> | null {
  if (!json) return null;
  try {
    return resumeJsonSchema.parse(JSON.parse(json));
  } catch {
    return null;
  }
}

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const rows = await ctx.resumeRepo.list(ctx.user!.id);
      return rows.map((r) => ({
        id: r.id,
        uploadId: r.uploadId ?? null,
        parseStatus: (r.parseStatus ?? null) as z.infer<typeof resumeSummarySchema>["parseStatus"],
        title: r.title ?? null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string() }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.getById(ctx.user!.id, input.resumeId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      }
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: (row.parseStatus ?? null) as z.infer<typeof resumeSummarySchema>["parseStatus"],
        title: row.title ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        data: parseResumeJson(row.json ?? null),
      };
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string() }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.findByUploadId(ctx.user!.id, input.uploadId);
      if (!row) return null;
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: (row.parseStatus ?? null) as z.infer<typeof resumeSummarySchema>["parseStatus"],
        title: row.title ?? null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        data: parseResumeJson(row.json ?? null),
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string() }))
    .output(resumeStatusSchema)
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user!.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      const resume = await ctx.resumeRepo.findByUploadId(ctx.user!.id, input.uploadId);
      return {
        uploadId: upload.id,
        uploadStatus: upload.status as z.infer<typeof uploadStatusSchema>,
        errorMessage: upload.errorMessage ?? null,
        resumeId: resume?.id ?? null,
        parseStatus: (resume?.parseStatus ?? null) as z.infer<typeof resumeStatusSchema>["parseStatus"],
      };
    }),
});
