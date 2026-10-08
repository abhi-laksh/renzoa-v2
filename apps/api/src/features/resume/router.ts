import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { resumeJsonSchema, parseStatusSchema } from "./schema";

export const resumeRouter = router({
  list: protectedProcedure
    .output(
      z.array(
        z.object({
          id: z.string(),
          uploadId: z.string().nullable(),
          parseStatus: parseStatusSchema.nullable(),
          createdAt: z.number(),
          updatedAt: z.number(),
          name: z.string().nullable(),
        }),
      ),
    )
    .query(async ({ ctx }) => {
      const rows = await ctx.resumeRepo.listByUserId(ctx.user.id);
      return rows.map((r) => {
        let name: string | null = null;
        if (r.json) {
          try {
            const data = resumeJsonSchema.parse(JSON.parse(r.json));
            name = data.basics.name ?? null;
          } catch {
            /* ignore */
          }
        }
        return {
          id: r.id,
          uploadId: r.uploadId ?? null,
          parseStatus: r.parseStatus ?? null,
          createdAt: r.createdAt as number,
          updatedAt: r.updatedAt as number,
          name,
        };
      });
    }),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(
      z.object({
        id: z.string(),
        uploadId: z.string().nullable(),
        parseStatus: parseStatusSchema.nullable(),
        data: resumeJsonSchema.nullable(),
        createdAt: z.number(),
        updatedAt: z.number(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const row = await ctx.resumeRepo.getById(ctx.user.id, input.resumeId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      }
      let data: z.infer<typeof resumeJsonSchema> | null = null;
      if (row.json) {
        try {
          data = resumeJsonSchema.parse(JSON.parse(row.json));
        } catch {
          /* invalid stored json */
        }
      }
      return {
        id: row.id,
        uploadId: row.uploadId ?? null,
        parseStatus: row.parseStatus ?? null,
        data,
        createdAt: row.createdAt as number,
        updatedAt: row.updatedAt as number,
      };
    }),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(
      z.object({
        uploadStatus: z.string(),
        resumeId: z.string().nullable(),
        parseStatus: parseStatusSchema.nullable(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      const resume = await ctx.resumeRepo.findByUploadId(ctx.user.id, input.uploadId);
      return {
        uploadStatus: upload.status,
        resumeId: resume?.id ?? null,
        parseStatus: resume?.parseStatus ?? null,
      };
    }),
});
