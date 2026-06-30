import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import {
  deleteResume,
  getResume,
  getResumeByUploadId,
  getResumeStatus,
  listResumes,
  updateResume,
} from "./service";
import {
  deleteResumeInput,
  getResumeByUploadIdInput,
  getResumeInput,
  listResumesOutput,
  resumeDetailOutput,
  resumeStatusInput,
  resumeStatusOutput,
  updateResumeInput,
} from "./schema";
import { z } from "zod";

export const resumeRouter = router({
  list: protectedProcedure.output(listResumesOutput).query(({ ctx }) => {
    const repo = new ResumeRepository(ctx.db);
    return listResumes(repo, ctx.user.id);
  }),

  get: protectedProcedure
    .input(getResumeInput)
    .output(resumeDetailOutput)
    .query(({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      return getResume(repo, ctx.user.id, input.id);
    }),

  getByUploadId: protectedProcedure
    .input(getResumeByUploadIdInput)
    .output(resumeDetailOutput)
    .query(({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      return getResumeByUploadId(repo, ctx.user.id, input.uploadId);
    }),

  status: protectedProcedure
    .input(resumeStatusInput)
    .output(resumeStatusOutput)
    .query(({ input, ctx }) =>
      getResumeStatus(ctx.uploadRepo, new ResumeRepository(ctx.db), ctx.user.id, input.uploadId),
    ),

  update: protectedProcedure
    .input(updateResumeInput)
    .output(resumeDetailOutput)
    .mutation(({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      return updateResume(repo, ctx.user.id, input.id, input.data);
    }),

  delete: protectedProcedure
    .input(deleteResumeInput)
    .output(z.object({ ok: z.literal(true) }))
    .mutation(({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      return deleteResume(repo, ctx.user.id, input.id);
    }),
});
