import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { uploadStatusSchema } from "../upload/schema";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  title: z.string().nullable(),
  name: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailSchema = resumeSummarySchema.extend({
  data: z.unknown().nullable(),
});

function extractName(jsonText: string | null | undefined): string | null {
  if (!jsonText) return null;
  try {
    const parsed = JSON.parse(jsonText as string);
    return parsed?.basics?.name ?? null;
  } catch {
    return null;
  }
}

export const resumeRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        cursor: z.string().optional(),
        limit: z.number().int().min(1).max(50).default(20),
      }),
    )
    .output(
      z.object({
        items: z.array(resumeSummarySchema),
        nextCursor: z.string().nullable(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const rows = await ctx.resumeRepo.list(ctx.user.id, input.limit + 1, input.cursor);
      const hasMore = rows.length > input.limit;
      const page = hasMore ? rows.slice(0, input.limit) : rows;
      const last = page[page.length - 1];
      return {
        items: page.map((r) => ({
          id: r.id,
          uploadId: r.uploadId ?? null,
          parseStatus: r.parseStatus ?? null,
          title: r.title ?? null,
          name: extractName(r.json),
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })),
        nextCursor: hasMore && last ? String(last.createdAt) : null,
      };
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeDetailSchema)
    .query(async ({ input, ctx }) => {
      const r = await ctx.resumeRepo.getById(ctx.user.id, input.resumeId);
      if (!r) throw new TRPCError({ code: "NOT_FOUND" });
      let data: unknown = null;
      if (r.json) {
        try {
          data = JSON.parse(r.json as string);
        } catch {
          /* ignore */
        }
      }
      return {
        id: r.id,
        uploadId: r.uploadId ?? null,
        parseStatus: r.parseStatus ?? null,
        title: r.title ?? null,
        name: extractName(r.json),
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        data,
      };
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailSchema.nullable())
    .query(async ({ input, ctx }) => {
      const r = await ctx.resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      if (!r) return null;
      let data: unknown = null;
      if (r.json) {
        try {
          data = JSON.parse(r.json as string);
        } catch {
          /* ignore */
        }
      }
      return {
        id: r.id,
        uploadId: r.uploadId ?? null,
        parseStatus: r.parseStatus ?? null,
        title: r.title ?? null,
        name: extractName(r.json),
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        data,
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(
      z.object({
        status: uploadStatusSchema,
        errorMessage: z.string().nullable(),
        resumeId: z.string().nullable(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findById(input.uploadId);
      if (!upload) throw new TRPCError({ code: "NOT_FOUND" });
      if (upload.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
      let resumeId: string | null = null;
      if (upload.status === "parsed") {
        const resume = await ctx.resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
        resumeId = resume?.id ?? null;
      }
      return {
        status: upload.status as z.infer<typeof uploadStatusSchema>,
        errorMessage: upload.errorMessage ?? null,
        resumeId,
      };
    }),
});
