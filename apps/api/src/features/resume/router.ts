import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { resumeJsonSchema } from "./schema";
import {
  listResumes,
  getResume,
  getResumeByUploadId,
  updateResume,
} from "./service";

const resumeSummarySchema = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.enum(["complete", "partial"]).nullable(),
  basics: z.object({ name: z.string(), headline: z.string().optional() }).nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export const resumeRouter = router({
  list: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(20) }).default({}))
    .output(z.array(resumeSummarySchema))
    .query(({ input, ctx }) =>
      listResumes(ctx.resumeRepo, ctx.user.id, input.limit),
    ),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(z.object({ id: z.string(), data: resumeJsonSchema }))
    .query(async ({ input, ctx }) => {
      const { row, data } = await getResume(ctx.resumeRepo, ctx.user.id, input.resumeId);
      return { id: row.id, data };
    }),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(z.object({
      resume: resumeSummarySchema.nullable(),
      uploadStatus: z.string().nullable(),
    }))
    .query(({ input, ctx }) =>
      getResumeByUploadId(ctx.resumeRepo, ctx.uploadRepo, ctx.user.id, input.uploadId),
    ),

  update: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1), data: resumeJsonSchema }))
    .output(resumeSummarySchema)
    .mutation(({ input, ctx }) =>
      updateResume(ctx.resumeRepo, ctx.user.id, input.resumeId, input.data),
    ),
});
