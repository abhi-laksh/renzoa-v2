import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { resumeJsonSchema } from "./schema";
import {
  deleteResume,
  getResume,
  getResumeByUploadId,
  getUploadStatus,
  listResumes,
  updateResume,
} from "./service";

const resumeSummaryOutput = z.object({
  id: z.string(),
  uploadId: z.string().nullable(),
  parseStatus: z.string().nullable(),
  title: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const resumeDetailOutput = resumeSummaryOutput.extend({
  data: resumeJsonSchema.nullable(),
});

const uploadStatusOutput = z.object({
  uploadId: z.string(),
  status: z.string(),
  errorMessage: z.string().nullable(),
  resumeId: z.string().nullable(),
});

export const resumeRouter = router({
  list: protectedProcedure.output(z.array(resumeSummaryOutput)).query(({ ctx }) =>
    listResumes(ctx.resumeRepo, ctx.user.id),
  ),

  get: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(resumeDetailOutput)
    .query(({ input, ctx }) => getResume(ctx.resumeRepo, ctx.user.id, input.resumeId)),

  getByUploadId: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeDetailOutput.nullable())
    .query(({ input, ctx }) =>
      getResumeByUploadId(ctx.resumeRepo, ctx.user.id, input.uploadId),
    ),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(uploadStatusOutput)
    .query(({ input, ctx }) =>
      getUploadStatus(ctx.uploadRepo, ctx.resumeRepo, ctx.user.id, input.uploadId),
    ),

  update: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1), data: resumeJsonSchema }))
    .output(resumeDetailOutput)
    .mutation(({ input, ctx }) =>
      updateResume(ctx.resumeRepo, ctx.user.id, input.resumeId, input.data),
    ),

  delete: protectedProcedure
    .input(z.object({ resumeId: z.string().min(1) }))
    .output(z.object({ ok: z.literal(true) }))
    .mutation(async ({ input, ctx }) => {
      await deleteResume(ctx.resumeRepo, ctx.user.id, input.resumeId);
      return { ok: true as const };
    }),
});
