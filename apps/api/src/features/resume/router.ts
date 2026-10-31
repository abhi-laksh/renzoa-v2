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

const uploadStatusResponseSchema = z.object({
  uploadId: z.string(),
  status: uploadStatusSchema,
  errorMessage: z.string().nullable(),
  resumeId: z.string().nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const rows = await ctx.resumeRepo.listByUser(ctx.user.id);
      return rows.map((r) => {
        let name: string | null = null;
        if (r.json) {
          try {
            const data = JSON.parse(r.json) as { basics?: { name?: string } };
            name = data.basics?.name ?? null;
          } catch {
            // ignore
          }
        }
        return {
          id: r.id,
          uploadId: r.uploadId ?? null,
          parseStatus: r.parseStatus ?? null,
          title: r.title ?? null,
          name,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        };
      });
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.getById(ctx.user.id, input.id);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "RESUME_NOT_FOUND" });
      }
      return row;
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string() }))
    .output(resumeSummarySchema.nullable())
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      if (!row) return null;
      let name: string | null = null;
      if (row.json) {
        try {
          const data = JSON.parse(row.json) as { basics?: { name?: string } };
          name = data.basics?.name ?? null;
        } catch {
          // ignore
        }
      }
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus ?? null,
        title: row.title ?? null,
        name,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string() }))
    .output(uploadStatusResponseSchema)
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "UPLOAD_NOT_FOUND" });
      }
      let resumeId: string | null = null;
      if (upload.status === "parsed") {
        const resume = await ctx.resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
        resumeId = resume?.id ?? null;
      }
      return {
        uploadId: upload.id,
        status: upload.status as z.infer<typeof uploadStatusSchema>,
        errorMessage: upload.errorMessage ?? null,
        resumeId,
      };
    }),
});
