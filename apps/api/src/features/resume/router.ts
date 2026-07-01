import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import {
  listResumesOutput,
  getResumeInput,
  getResumeOutput,
  getByUploadIdInput,
  resumeStatusOutput,
  updateResumeInput,
  tailorResumeInput,
  tailorResumeOutput,
} from "./schema";
import {
  listResumes,
  getResume,
  getResumeByUploadId,
  updateResume,
  tailorResume,
} from "./service";

export const resumeRouter = router({
  list: protectedProcedure
    .output(listResumesOutput)
    .query(({ ctx }) => listResumes(ctx.db, ctx.user.id)),

  get: protectedProcedure
    .input(getResumeInput)
    .output(getResumeOutput)
    .query(({ input, ctx }) => getResume(ctx.db, ctx.user.id, input.resumeId)),

  getByUploadId: protectedProcedure
    .input(getByUploadIdInput)
    .output(getResumeOutput.nullable())
    .query(({ input, ctx }) => getResumeByUploadId(ctx.db, ctx.user.id, input.uploadId)),

  status: protectedProcedure
    .input(z.object({ uploadId: z.string().min(1) }))
    .output(resumeStatusOutput)
    .query(async ({ input, ctx }) => {
      const upload = await ctx.uploadRepo.findById(input.uploadId);
      if (!upload || upload.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Upload not found" });
      }
      const resume = await getResumeByUploadId(ctx.db, ctx.user.id, input.uploadId);
      return {
        uploadStatus: upload.status,
        resumeId: resume?.id ?? null,
      };
    }),

  update: protectedProcedure
    .input(updateResumeInput)
    .output(getResumeOutput)
    .mutation(({ input, ctx }) =>
      updateResume(ctx.db, ctx.user.id, input.resumeId, {
        title: input.title,
        data: input.data,
      }),
    ),
});

export const tailorResumeProcedure = protectedProcedure
  .input(tailorResumeInput)
  .output(tailorResumeOutput)
  .mutation(({ input, ctx }) =>
    tailorResume(
      { userId: ctx.user.id, input },
      { db: ctx.db, jobsRepo: ctx.jobsRepo, ai: ctx.ai },
    ),
  );
